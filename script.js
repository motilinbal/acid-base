document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('calculator-form');
    const resultsContainer = document.getElementById('results');

    form.addEventListener('submit', (event) => {
        event.preventDefault();

        // --- 1. GET INPUT VALUES ---
        const ph = parseFloat(document.getElementById('ph').value);
        const pco2 = parseFloat(document.getElementById('pco2').value);
        const hco3 = parseFloat(document.getElementById('hco3').value);
        const na = parseFloat(document.getElementById('na').value);
        const cl = parseFloat(document.getElementById('cl').value);
        const albumin = parseFloat(document.getElementById('albumin').value);
        const bun = parseFloat(document.getElementById('bun').value);
        const glucose = parseFloat(document.getElementById('glucose').value);
        let ethanol = parseFloat(document.getElementById('ethanol').value);
        
        if (isNaN(ethanol)) {
            ethanol = 0;
        }

        // --- 2. DEFINE BASELINES ---
        const phBaseline = 7.4;
        const pco2Baseline = 40;
        const hco3Baseline = 24;
        const normalAGUpper = 12;

        // --- 3. PRELIMINARY ANALYSIS ---
        let preliminaryDisorderType = 'Normal';
        let preliminaryDisorderOrigin = 'N/A';
        if (ph < phBaseline) {
            preliminaryDisorderType = 'Acidosis';
            preliminaryDisorderOrigin = (pco2 > pco2Baseline) ? 'Respiratory' : 'Metabolic';
        } else if (ph > phBaseline) {
            preliminaryDisorderType = 'Alkalosis';
            preliminaryDisorderOrigin = (pco2 < pco2Baseline) ? 'Respiratory' : 'Metabolic';
        }

        // --- 4. ANION & DELTA GAP CALCULATIONS ---
        let anionGapDisplay = 'N/A';
        let correctedAnionGapDisplay = 'N/A';
        let anionGapAnalysis = 'N/A';
        let goldmarkMnemonic = '';
        let finalAG = NaN;
        let isHagmaPresent = false;
        
        let hco3BeforeDisplay = 'N/A';
        let deltaGapAnalysis = '';

        if (!isNaN(na) && !isNaN(cl)) {
            const anionGap = na - (hco3 + cl);
            anionGapDisplay = `${anionGap.toFixed(1)} mEq/L`;
            finalAG = anionGap;

            if (!isNaN(albumin)) {
                const correctedAG = anionGap + 2.5 * (4 - albumin);
                correctedAnionGapDisplay = `${correctedAG.toFixed(1)} mEq/L (Corrected for Albumin)`;
                finalAG = correctedAG;
            }

            if (finalAG > normalAGUpper) {
                isHagmaPresent = true;
                anionGapAnalysis = 'High Anion Gap Metabolic Acidosis (HAGMA)';
                goldmarkMnemonic = `G: Glycols\nO: Oxoproline\nL: L-Lactate\nD: D-Lactate\nM: Methanol\nA: Aspirin\nR: Renal Failure\nK: Ketoacidosis`;
                
                // Delta Gap Calculation for pre-existing disorders
                const hco3Before = hco3 + (finalAG - 12);
                hco3BeforeDisplay = `~${hco3Before.toFixed(1)} mEq/L`;
                if (hco3Before < 22) {
                    deltaGapAnalysis = 'concomitant non-anion gap metabolic acidosis';
                } else if (hco3Before > 26) {
                    deltaGapAnalysis = 'pre-existing metabolic alkalosis';
                } else {
                    deltaGapAnalysis = 'No pre-existing acid-base disorder';
                }
            } else {
                anionGapAnalysis = 'Anion gap is normal';
            }
        } else {
            anionGapAnalysis = 'Na and/or Cl not provided';
        }
        
        // --- 5. FINAL DIAGNOSIS SYNTHESIS ---
        let primaryDiagnosis = 'Undetermined';
        if (isHagmaPresent && preliminaryDisorderOrigin === 'Metabolic' && preliminaryDisorderType === 'Acidosis') {
            primaryDiagnosis = 'High Anion Gap Metabolic Acidosis';
        } else if (preliminaryDisorderType !== 'Normal') {
            primaryDiagnosis = `${preliminaryDisorderOrigin} ${preliminaryDisorderType}`;
        } else {
            primaryDiagnosis = 'Normal Acid-Base Status';
        }

        // --- 5.5. ASSESS COMPENSATION ---
        let expectedPco2Display = 'N/A';
        let expectedHco3Display = 'N/A';
        let compensationAnalysis = 'N/A';

        // Compensation rules should always run for a non-normal primary disorder.
        if (preliminaryDisorderType !== 'Normal') {
             if (preliminaryDisorderOrigin === 'Metabolic') {
                if (preliminaryDisorderType === 'Acidosis') { // ** FIX IS HERE ** Removed !isHagmaPresent
                    const expectedPco2Lower = (1.5 * hco3) + 8 - 2;
                    const expectedPco2Upper = (1.5 * hco3) + 8 + 2;
                    expectedPco2Display = `Winter's: ${expectedPco2Lower.toFixed(1)} - ${expectedPco2Upper.toFixed(1)} mmHg`;
                    if (pco2 > expectedPco2Upper) compensationAnalysis = 'Concomitant Respiratory Acidosis';
                    else if (pco2 < expectedPco2Lower) compensationAnalysis = 'Concomitant Respiratory Alkalosis';
                    else compensationAnalysis = 'Appropriate respiratory compensation';
                } else if (preliminaryDisorderType === 'Alkalosis') {
                    const deltaHco3 = hco3 - hco3Baseline;
                    const predictedPco2 = pco2Baseline + (2/3 * deltaHco3);
                    expectedPco2Display = `~${predictedPco2.toFixed(1)} mmHg`;
                    if (pco2 > predictedPco2 + 3) compensationAnalysis = 'Concomitant Respiratory Acidosis';
                    else if (pco2 < predictedPco2 - 3) compensationAnalysis = 'Concomitant Respiratory Alkalosis';
                    else compensationAnalysis = 'Appropriate respiratory compensation';
                }
            } else if (preliminaryDisorderOrigin === 'Respiratory') {
                const deltaPco2 = pco2 - pco2Baseline;
                if (preliminaryDisorderType === 'Acidosis') {
                    const expectedHco3Acute = hco3Baseline + (deltaPco2 / 10) * 1;
                    const expectedHco3Chronic = hco3Baseline + (deltaPco2 / 10) * 3;
                    expectedHco3Display = `Acute: ~${expectedHco3Acute.toFixed(1)}, Chronic: ~${expectedHco3Chronic.toFixed(1)} mEq/L`;
                    if (hco3 > expectedHco3Chronic) compensationAnalysis = 'Concomitant Metabolic Alkalosis';
                    else if (hco3 < expectedHco3Acute) compensationAnalysis = 'Concomitant Metabolic Acidosis';
                    else compensationAnalysis = 'Compensation is within the expected acute-to-chronic range';
                } else if (preliminaryDisorderType === 'Alkalosis') {
                    const expectedHco3Acute = hco3Baseline + (deltaPco2 / 10) * 2;
                    const expectedHco3Chronic = hco3Baseline + (deltaPco2 / 10) * 4;
                    expectedHco3Display = `Acute: ~${expectedHco3Acute.toFixed(1)}, Chronic: ~${expectedHco3Chronic.toFixed(1)} mEq/L`;
                    if (hco3 > expectedHco3Acute) compensationAnalysis = 'Concomitant Metabolic Alkalosis';
                    else if (hco3 < expectedHco3Chronic) compensationAnalysis = 'Concomitant Metabolic Acidosis';
                    else compensationAnalysis = 'Compensation is within the expected acute-to-chronic range';
                }
            }
        }
       
        // --- 5.7 OSMOLAR GAP ANALYSIS (for HAGMA) ---
        let calculatedOsmolalityDisplay = 'N/A';
        let osmolarGapNote = '';

        if (isHagmaPresent) {
            if (!isNaN(na) && !isNaN(bun) && !isNaN(glucose)) {
                const calculatedOsmolality = (2 * na) + (bun / 2.8) + (glucose / 18) + (ethanol / 3.7);
                calculatedOsmolalityDisplay = `${calculatedOsmolality.toFixed(1)} mOsm/kg`;
                osmolarGapNote = `Compare to measured osmolality. A gap > 10 may suggest unmeasured osmoles (toxic alcohols, lactic acidosis, ketoacidosis, CKD, sickle cell syndrome)`;
            } else {
                calculatedOsmolalityDisplay = 'Na, BUN, or Glucose not provided';
            }
        }

        // --- 6. RENDER RESULTS TO UI ---
        renderResults();

        function renderResults() {
            resultsContainer.innerHTML = ''; // Clear previous results

            let html = '';

            // Card 1: Primary Disorder
            html += createCard('Primary Disorder', [
                { value: primaryDiagnosis, fullWidth: true }
            ]);

            // Card 2: Compensation Analysis
            const compensationItems = [];
            if (expectedPco2Display !== 'N/A') compensationItems.push({ label: 'Expected pCO₂', value: expectedPco2Display });
            if (expectedHco3Display !== 'N/A') compensationItems.push({ label: 'Expected HCO₃⁻', value: expectedHco3Display });
            if (compensationAnalysis !== 'N/A') compensationItems.push({ label: 'Interpretation', value: compensationAnalysis });
            if (compensationItems.length > 0) {
                html += createCard('Compensation Analysis', compensationItems);
            }

            // Card 3: Anion Gap
            const agItems = [];
            if (anionGapDisplay !== 'N/A') agItems.push({ label: 'Anion Gap', value: anionGapDisplay });
            if (correctedAnionGapDisplay !== 'N/A') agItems.push({ label: 'Corrected AG', value: correctedAnionGapDisplay });
            if (anionGapAnalysis !== 'N/A' && !anionGapAnalysis.includes('not provided')) {
                agItems.push({ label: 'Interpretation', value: anionGapAnalysis });
            }
            if (goldmarkMnemonic) agItems.push({ label: 'GOLDMARK', value: goldmarkMnemonic, fullWidth: true });
            if (agItems.length > 0) {
                 html += createCard('Anion Gap Analysis', agItems);
            }
            
            // Card 4: Delta Gap
            const deltaItems = [];
            if (hco3BeforeDisplay !== 'N/A') deltaItems.push({ label: 'Bicarbonate Before', value: hco3BeforeDisplay });
            if (deltaGapAnalysis) deltaItems.push({ label: 'Interpretation', value: deltaGapAnalysis });
            if (deltaItems.length > 0) {
                html += createCard('Delta Gap Analysis', deltaItems);
            }

            // Card 5: Osmolar Gap
            const osmolItems = [];
            if (calculatedOsmolalityDisplay !== 'N/A' && !calculatedOsmolalityDisplay.includes('not provided')) {
                 osmolItems.push({ label: 'Calculated Osmolality', value: calculatedOsmolalityDisplay });
            }
            if (osmolarGapNote) osmolItems.push({ label: 'Note', value: osmolarGapNote, fullWidth: true});
             if (osmolItems.length > 0) {
                html += createCard('Osmolar Gap Analysis', osmolItems);
            }

            resultsContainer.innerHTML = html;
        }

        function createCard(title, items) {
            let itemsHtml = items.map(item => {
                if (item.fullWidth) {
                    return `<div class="result-item full-width"><span class="value">${item.value.replace(/\n/g, '<br>')}</span></div>`;
                }
                return `<div class="result-item"><span class="label">${item.label}</span><span class="value">${item.value}</span></div>`;
            }).join('');

            return `<div class="result-card"><h2>${title}</h2>${itemsHtml}</div>`;
        }
    });
});

