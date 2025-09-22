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

        // --- 5. DETERMINE METABOLIC vs RESPIRATORY ---
        if (primaryDisorderType !== 'Normal pH') {
            // Determine the "direction" of change for each value relative to its baseline.
            // Math.sign returns -1 for negative, 1 for positive, 0 for zero.
            const phDirection = Math.sign(ph - phBaseline);
            const pco2Direction = Math.sign(pco2 - pco2Baseline);
            const hco3Direction = Math.sign(hco3 - hco3Baseline);

            // Per the rule: if all three move in the same direction, it's metabolic.
            if (phDirection === pco2Direction && phDirection === hco3Direction) {
                primaryDisorderOrigin = 'Metabolic';
            } else {
                primaryDisorderOrigin = 'Respiratory';
            }
            
            primaryDiagnosis = `Primary ${primaryDisorderOrigin} ${primaryDisorderType}`;
        } else {
            primaryDiagnosis = 'pH is normal. Analysis requires checking other values for compensation or mixed disorders.';
        }


        // --- 6. LOGGING FOR VERIFICATION ---
        // Print all calculated variables to the console as requested.
        console.clear(); // Clear previous logs for cleaner testing
        console.log("--- Acid-Base Analysis ---");
        console.log(`Input pH: ${ph}, pCO₂: ${pco2}, HCO₃⁻: ${hco3}`);
        console.log("--------------------------");
        console.log(`Calculated Disorder Type: ${primaryDisorderType}`);
        console.log(`Calculated Disorder Origin: ${primaryDisorderOrigin}`);
        console.log("--------------------------");
        console.log(`Primary Diagnosis: ${primaryDiagnosis}`);
        console.log("--- End of Analysis ---");
    });
});
