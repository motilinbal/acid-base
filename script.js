document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('calculator-form');

    form.addEventListener('submit', (event) => {
        // Prevent the default form submission which reloads the page
        event.preventDefault();

        // --- 1. GET INPUT VALUES ---
        // Retrieve values from the form and convert them to numbers.
        // Using parseFloat is crucial for numerical comparisons.
        const ph = parseFloat(document.getElementById('ph').value);
        const pco2 = parseFloat(document.getElementById('pco2').value);
        const hco3 = parseFloat(document.getElementById('hco3').value);

        // --- 2. DEFINE BASELINES ---
        const phBaseline = 7.4;
        const pco2Baseline = 40;
        const hco3Baseline = 24;

        // --- 3. INITIALIZE RESULT VARIABLES ---
        // We will store our findings in these variables.
        let primaryDisorderType = 'Undetermined';
        let primaryDisorderOrigin = 'Undetermined';
        let primaryDiagnosis = 'Undetermined';

        // --- 4. DETERMINE ACIDOSIS vs ALKALOSIS ---
        if (ph < phBaseline) {
            primaryDisorderType = 'Acidosis';
        } else if (ph > phBaseline) {
            primaryDisorderType = 'Alkalosis';
        } else {
            // A pH of exactly 7.4 could indicate a fully compensated or mixed disorder.
            primaryDisorderType = 'Normal pH'; 
        }

        // --- 5. DETERMINE METABOLIC vs RESPIRATORY (Corrected Logic) ---
        // This new logic directly assesses the cause based on standard clinical rules.
        if (primaryDisorderType === 'Acidosis') {
            // In acidosis, is the pCO2 high (respiratory cause) or is the HCO3 low (metabolic cause)?
            if (pco2 > pco2Baseline) {
                primaryDisorderOrigin = 'Respiratory';
            } else {
                primaryDisorderOrigin = 'Metabolic';
            }
        } else if (primaryDisorderType === 'Alkalosis') {
            // In alkalosis, is the pCO2 low (respiratory cause) or is the HCO3 high (metabolic cause)?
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
            if (primaryDisorderType === 'Acidosis') {
                // Use Winter’s formula: Expected pCO2 = (1.5 x HCO3) + 8 ± 2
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
                // For metabolic alkalosis, PCO2 should rise ~0.7 for every 1 rise in HCO3.
                // The user-provided rule is a 2/3 rise.
                const deltaHco3 = hco3 - hco3Baseline;
                const predictedPco2 = pco2Baseline + (2/3 * deltaHco3);
                expectedPco2Display = `~${predictedPco2.toFixed(1)} mmHg`;

                // A tolerance is clinically appropriate. We'll use a range of +/- 3 mmHg.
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
                // Acute: +1 HCO3 for every 10 pCO2 rise
                const expectedHco3Acute = hco3Baseline + (deltaPco2 / 10) * 1;
                // Chronic: +3 HCO3 for every 10 pCO2 rise
                const expectedHco3Chronic = hco3Baseline + (deltaPco2 / 10) * 3; // Rule says 3, common clinical practice uses 3.5
                expectedHco3Display = `Acute: ~${expectedHco3Acute.toFixed(1)}, Chronic: ~${expectedHco3Chronic.toFixed(1)} mEq/L`;

                if (hco3 > expectedHco3Chronic) {
                    compensationAnalysis = 'Concomitant Metabolic Alkalosis';
                } else if (hco3 < expectedHco3Acute) {
                    compensationAnalysis = 'Concomitant Metabolic Acidosis';
                } else {
                    compensationAnalysis = 'Compensation is within the expected acute-to-chronic range.';
                }
            } else if (primaryDisorderType === 'Alkalosis') { // Alkalosis
                // Acute: -2 HCO3 for every 10 pCO2 fall
                const expectedHco3Acute = hco3Baseline + (deltaPco2 / 10) * 2; // deltaPco2 is negative
                // Chronic: -4 HCO3 for every 10 pCO2 fall
                const expectedHco3Chronic = hco3Baseline + (deltaPco2 / 10) * 4; // deltaPco2 is negative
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

        // --- 6. LOGGING FOR VERIFICATION ---
        // Print all calculated variables to the console as requested.
        console.clear(); // Clear previous logs for cleaner testing
        console.log("--- Acid-Base Analysis ---");
        console.log(`Input pH: ${ph}, pCO₂: ${pco2}, HCO₃⁻: ${hco3}`);
        console.log("--------------------------");
        console.log(`Primary Diagnosis: ${primaryDiagnosis}`);
        console.log("--- Compensation Analysis ---");
        console.log(`Expected pCO₂: ${expectedPco2Display}`);
        console.log(`Expected HCO₃⁻: ${expectedHco3Display}`);
        console.log(`Result: ${compensationAnalysis}`);
        console.log("--- End of Analysis ---");
    });
});

