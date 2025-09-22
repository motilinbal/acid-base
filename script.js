document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('calculator-form');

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

        // --- 2. DEFINE BASELINES AND NORMAL RANGES ---
        const phBaseline = 7.4;
        const pco2Baseline = 40;
        const hco3Baseline = 24;
        const normalAGUpper = 12;

        const normalPhRange = { lower: 7.35, upper: 7.45 };
        const normalPco2Range = { lower: 35, upper: 45 };
        const normalHco3Range = { lower: 22, upper: 26 };

        // --- 3. INITIALIZE RESULT VARIABLES ---
        let primaryDisorderType = 'Undetermined';
        let primaryDisorderOrigin = 'Undetermined';
        let primaryDiagnosis = 'Undetermined';

        // --- 4. REVISED LOGIC: CHECK FOR NORMALCY FIRST ---
        const isPhNormal = ph >= normalPhRange.lower && ph <= normalPhRange.upper;
        const isPco2Normal = pco2 >= normalPco2Range.lower && pco2 <= normalPco2Range.upper;
        const isHco3Normal = hco3 >= normalHco3Range.lower && hco3 <= normalHco3Range.upper;

        if (isPhNormal && isPco2Normal && isHco3Normal) {
            primaryDiagnosis = 'Normal Acid-Base Status';
            primaryDisorderType = 'Normal';
        } else {
            // Determine primary disorder if not normal
            if (ph < phBaseline) {
                primaryDisorderType = 'Acidosis';
                if (pco2 > pco2Baseline) {
                    primaryDisorderOrigin = 'Respiratory';
                } else {
                    primaryDisorderOrigin = 'Metabolic';
                }
            } else if (ph > phBaseline) {
                primaryDisorderType = 'Alkalosis';
                if (pco2 < pco2Baseline) {
                    primaryDisorderOrigin = 'Respiratory';
                } else {
                    primaryDisorderOrigin = 'Metabolic';
                }
            }
            primaryDiagnosis = `Primary ${primaryDisorderOrigin} ${primaryDisorderType}`;
        }

        // --- 5. ANION GAP ANALYSIS ---
        let anionGapDisplay = 'N/A';
        let correctedAnionGapDisplay = 'N/A';
        let anionGapAnalysis = 'N/A';
        let goldmarkMnemonic = '';
        let finalAG = NaN;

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
                // If the main panel is normal, this is a contextual finding, not a primary diagnosis override.
                if (primaryDisorderType === 'Normal') {
                    anionGapAnalysis = 'Anion gap is elevated.';
                } else if (primaryDisorderOrigin !== 'Metabolic' || primaryDisorderType !== 'Acidosis') {
                    primaryDiagnosis += ' with an underlying High Anion Gap Metabolic Acidosis.';
                }

                goldmarkMnemonic = `Potential HAGMA Etiologies (GOLDMARK):\n- G: Glycols\n- O: Oxoproline\n- L: L-Lactate\n- D: D-Lactate\n- M: Methanol\n- A: Aspirin\n- R: Renal Failure\n- K: Ketoacidosis`;

            } else {
                anionGapAnalysis = 'Anion gap is normal.';
            }
        } else {
            anionGapAnalysis = 'Na and/or Cl not provided.';
        }

        // --- 5.5. ASSESS COMPENSATION ---
        let expectedPco2Display = 'N/A';
        let expectedHco3Display = 'N/A';
        let compensationAnalysis = 'N/A';

        if (primaryDisorderType !== 'Normal') {
             if (primaryDisorderOrigin === 'Metabolic') {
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
        }
       
        // --- 5.7 OSMOLAR GAP ANALYSIS (for HAGMA) ---
        let calculatedOsmolalityDisplay = 'N/A';
        let osmolarGapNote = '';

        if (finalAG > normalAGUpper) {
            if (!isNaN(na) && !isNaN(bun) && !isNaN(glucose)) {
                const calculatedOsmolality = (2 * na) + (bun / 2.8) + (glucose / 18) + (ethanol / 3.7);
                calculatedOsmolalityDisplay = `${calculatedOsmolality.toFixed(1)} mOsm/kg`;
                osmolarGapNote = `Compare to measured osmolality. A gap > 10 may suggest unmeasured osmoles (e.g., toxic alcohols).`;
            } else {
                calculatedOsmolalityDisplay = 'Na, BUN, or Glucose not provided.';
            }
        }

        // --- 5.8 DELTA GAP ANALYSIS (for HAGMA) ---
        let hco3BeforeDisplay = 'N/A';
        let deltaGapAnalysis = '';

        if (finalAG > normalAGUpper) {
            const hco3Before = hco3 + (finalAG - 12);
            hco3BeforeDisplay = `~${hco3Before.toFixed(1)} mEq/L`;

            if (hco3Before < 22) {
                deltaGapAnalysis = 'Suggests a concomitant non-anion gap metabolic acidosis.';
            } else if (hco3Before > 26) {
                deltaGapAnalysis = 'Suggests a concomitant metabolic alkalosis.';
            } else {
                deltaGapAnalysis = 'No evidence of an additional metabolic disorder by delta gap.';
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

        console.log("--- Delta Gap Analysis ---");
        console.log(`"Bicarbonate Before": ${hco3BeforeDisplay}`);
        if (deltaGapAnalysis) {
            console.log(`Interpretation: ${deltaGapAnalysis}`);
        }
        
        console.log("--- End of Analysis ---");
    });
});

