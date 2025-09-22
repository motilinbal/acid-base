document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('calculator-form');

    form.addEventListener('submit', (event) => {
        // Prevent the default form submission which reloads the page
        event.preventDefault();

        // In the next steps, we will read the values and perform calculations here.
        console.log('Form submitted. Calculations will be implemented next.');
        
        // Example of how to get a value
        const phValue = document.getElementById('ph').value;
        console.log(`pH entered: ${phValue}`);
    });
});