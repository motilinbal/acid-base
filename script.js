document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('calculator-form');

    form.addEventListener('submit', (event) => {
        // Prevent the default form submission which reloads the page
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
        
        // Default ethanol to 0 if not provided
        if (isNaN(ethanol)) {
            ethanol = 0;
        }

        // --- 2. DEFINE BASELINES ---
        const phBaseline = 7.4;
        const pco2Baseline = 40;
        const hco3Baseline = 24;
        const normalAGUpper = 12;

        // --- 3. INITIALIZE RESULT VARIABLES ---
        let primaryDisorderType = 'Undetermined';
        let primaryDisorderOrigin = 'Undetermined';
        let primaryDiagnosis = 'Undetermined';

        // --- 4. DETERMINE ACIDOSIS vs ALKALOSIS ---
        if (ph < phBaseline) {
            primaryDisorderType = 'Acidosis';
        } else if (ph > phBaseline) {
            primaryDisorderType = 'Alkalosis';
        } else {
            primaryDisorderType = 'Normal pH'; 
        }

        // --- 5. DETERMINE METABOLIC vs RESPIRATORY ---
        if (primaryDisorderType === 'Acidosis') {
            if (pco2 > pco2Baseline) {
                primaryDisorderOrigin = 'Respiratory';
            } else {
                primaryDisorderOrigin = 'Metabolic';
            }
        } else if (primaryDisorderType === 'Alkalosis') {
            if (pco2 < pco2Baseline) {
                primaryDisorderOrigin = 'Respiratory';
            } else {
                primaryDisorderOrigin = 'Metabolic';
            }
        }

        if (primaryDisorderType !== 'Normal pH') {
            primaryDiagnosis = `Primary ${primaryDisorderOrigin} ${primaryDisorderType}`;
        } else {
            primaryDiagnosis = 'pH is normal. Analysis requires checking other values for compensation or mixed disorders.';
        }

        // --- 5.5. ASSESS COMPENSATION FOR ALL DISORDERS ---
        let expectedPco2Display = 'N/A';
        let expectedHco3Display = 'N/A';
        let compensationAnalysis = 'N/A';

        if (primaryDisorderOrigin === 'Metabolic') {
            // ... (Metabolic compensation logic remains unchanged) ...
            if (primaryDisorderType === 'Acidosis') {
                const expectedPco2Lower = (1.5 * hco3) + 8 - 2;
                const expectedPco2Upper = (1.5 * hco3) + 8 + 2;
                expectedPco2Display = `Winter's: ${expectedPco2Lower.toFixed(1)} - ${expectedPco2Upper.toFixed(1)} mmHg`;
                if (pco2 > expectedPco2Upper) {
                    compensationAnalysis = 'Concomitant Respiratory Acidosis';
                } else if (pco2 < expectedPco2Lower) {
                    compensationAnalysis = 'Concomitant Respiratory Alkalosis';
                } else {
                    compensationAnalysis = 'Appropriate respiratory compensation.';
                }
            } else if (primaryDisorderType === 'Alkalosis') {
                const deltaHco3 = hco3 - hco3Baseline;
                const predictedPco2 = pco2Baseline + (2/3 * deltaHco3);
                expectedPco2Display = `~${predictedPco2.toFixed(1)} mmHg`;
                if (pco2 > predictedPco2 + 3) {
                    compensationAnalysis = 'Concomitant Respiratory Acidosis';
                } else if (pco2 < predictedPco2 - 3) {
                    compensationAnalysis = 'Concomitant Respiratory Alkalosis';
                } else {
                    compensationAnalysis = 'Appropriate respiratory compensation.';
                }
            }
        } else if (primaryDisorderOrigin === 'Respiratory') {
            // ... (Respiratory compensation logic remains unchanged) ...
            const deltaPco2 = pco2 - pco2Baseline;
            if (primaryDisorderType === 'Acidosis') {
                const expectedHco3Acute = hco3Baseline + (deltaPco2 / 10) * 1;
                const expectedHco3Chronic = hco3Baseline + (deltaPco2 / 10) * 3;
                expectedHco3Display = `Acute: ~${expectedHco3Acute.toFixed(1)}, Chronic: ~${expectedHco3Chronic.toFixed(1)} mEq/L`;
                if (hco3 > expectedHco3Chronic) {
                    compensationAnalysis = 'Concomitant Metabolic Alkalosis';
                } else if (hco3 < expectedHco3Acute) {
                    compensationAnalysis = 'Concomitant Metabolic Acidosis';
                } else {
                    compensationAnalysis = 'Compensation is within the expected acute-to-chronic range.';
                }
            } else if (primaryDisorderType === 'Alkalosis') {
                const expectedHco3Acute = hco3Baseline + (deltaPco2 / 10) * 2;
                const expectedHco3Chronic = hco3Baseline + (deltaPco2 / 10) * 4;
                expectedHco3Display = `Acute: ~${expectedHco3Acute.toFixed(1)}, Chronic: ~${expectedHco3Chronic.toFixed(1)} mEq/L`;
                if (hco3 > expectedHco3Acute) {
                    compensationAnalysis = 'Concomitant Metabolic Alkalosis';
                } else if (hco3 < expectedHco3Chronic) {
                    compensationAnalysis = 'Concomitant Metabolic Acidosis';
                } else {
                    compensationAnalysis = 'Compensation is within the expected acute-to-chronic range.';
                }
            }
        }

        // --- 5.6. ANION GAP ANALYSIS (for Metabolic Acidosis) ---
        let anionGapDisplay = 'N/A';
        let correctedAnionGapDisplay = 'N/A';
        let anionGapAnalysis = 'N/A (Not a Metabolic Acidosis)';
        let goldmarkMnemonic = '';
        let finalAG = NaN; // Will hold the definitive AG value

        if (primaryDisorderOrigin === 'Metabolic' && primaryDisorderType === 'Acidosis') {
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
                    anionGapAnalysis = 'High Anion Gap Metabolic Acidosis (HAGMA) detected.';
                    goldmarkMnemonic = `Potential HAGMA Etiologies (GOLDMARK):\n- G: Glycols (ethylene, propylene)\n- O: Oxoproline (from chronic acetaminophen use)\n- L: L-Lactate\n- D: D-Lactate (short bowel syndrome)\n- M: Methanol\n- A: Aspirin\n- R: Renal Failure\n- K: Ketoacidosis`;
                } else {
                    anionGapAnalysis = 'Normal Anion Gap Metabolic Acidosis.';
                }
            } else {
                anionGapAnalysis = 'Na and/or Cl not provided for AG calculation.';
            }
        }
        
        // --- NEW: 5.7 OSMOLAR GAP ANALYSIS (for HAGMA) ---
        let calculatedOsmolalityDisplay = 'N/A';
        let osmolarGapNote = '';

        // Trigger this check if HAGMA is confirmed.
        if (finalAG > normalAGUpper) {
            if (!isNaN(na) && !isNaN(bun) && !isNaN(glucose)) {
                // Formula: Calculated osmolality = (2x Na) + BUN/2.8 + Glucose/18 + Ethanol/3.7
                const calculatedOsmolality = (2 * na) + (bun / 2.8) + (glucose / 18) + (ethanol / 3.7);
                calculatedOsmolalityDisplay = `${calculatedOsmolality.toFixed(1)} mOsm/kg`;
                osmolarGapNote = `Compare to measured osmolality. A gap > 10 suggests potential toxic alcohols, ketoacidosis, or lactic acidosis. A normal gap does not rule out ingestion.`;
            } else {
                calculatedOsmolalityDisplay = 'Na, BUN, or Glucose not provided.';
            }
        }

        // --- 6. LOGGING FOR VERIFICATION ---
        console.clear();
        console.log("--- Acid-Base Analysis ---");
        console.log(`Input pH: ${ph}, pCO₂: ${pco2}, HCO₃⁻: ${hco3}`);
        console.log("--------------------------");
        console.log(`Primary Diagnosis: ${primaryDiagnosis}`);
        
        console.log("--- Compensation Analysis ---");
        console.log(`Expected pCO₂: ${expectedPco2Display}`);
        console.log(`Expected HCO₃⁻: ${expectedHco3Display}`);
        console.log(`Result: ${compensationAnalysis}`);
        
        console.log("--- Anion Gap Analysis ---");
        console.log(`Anion Gap: ${anionGapDisplay}`);
        console.log(`Corrected AG: ${correctedAnionGapDisplay}`);
        console.log(`Interpretation: ${anionGapAnalysis}`);
        if (goldmarkMnemonic) {
            console.log("--------------------------");
            console.log(goldmarkMnemonic);
        }

        console.log("--- Osmolar Gap Analysis ---");
        console.log(`Calculated Osmolality: ${calculatedOsmolalityDisplay}`);
        if (osmolarGapNote) {
            console.log(`Note: ${osmolarGapNote}`);
        }
        
        console.log("--- End of Analysis ---");
    });
});

