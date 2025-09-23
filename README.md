# Acid-Base Clinical Calculator

A lightweight, mobile-first, single-page web application for detailed acid-base disturbance analysis. This tool is designed for clinical use, providing a comprehensive interpretation of lab values on a clean, easy-to-read interface suitable for mobile devices.

The application performs a multi-step analysis based on user-provided lab values, presenting the results in organized, easy-to-understand summary cards.

## Features

This calculator provides a deep, rule-based analysis of acid-base status, including:

* **Primary Disorder Identification**: Determines the primary acid-base disorder (Metabolic Acidosis/Alkalosis, Respiratory Acidosis/Alkalosis) based on pH, pCO₂, and HCO₃⁻.
* **Anion Gap Calculation**: Calculates the Anion Gap and an Albumin-corrected Anion Gap to identify High Anion Gap Metabolic Acidosis (HAGMA).
* **GOLDMARK Mnemonic**: If HAGMA is detected, the application provides the **GOLDMARK** mnemonic as a reminder of potential etiologies.
* **Compensation Analysis**: For simple disorders, it calculates the expected metabolic or respiratory compensation to identify any concomitant disorders. It uses standard clinical formulas:
    * **Winter's Formula** for metabolic acidosis.
    * **Acute and Chronic Compensation** rules for respiratory disorders.
* **Delta Gap Analysis**: In cases of HAGMA, it calculates the "bicarbonate before" to identify underlying or pre-existing metabolic alkalosis or non-anion gap metabolic acidosis.
* **Osmolar Gap Calculation**: In cases of HAGMA, it calculates the serum osmolality to help assess for the presence of toxic alcohols.

## How to Use

No installation is required. Simply clone the repository, and open the `index.html` file in any modern web browser.
Alternatively, run the app online from GitHub Pages at [https://motilinbal.github.io/acid-base/](https://motilinbal.github.io/acid-base/).

Enter the patient's lab values into the input fields. The **pH, pCO₂, and HCO₃⁻ fields are required**. The other fields are optional but will enable more detailed analysis if provided. Click the "Calculate" button to see the full analysis.

## Technologies Used

This project is built with a focus on simplicity, speed, and portability, using only vanilla web technologies:

* **HTML5**
* **CSS3**
* **JavaScript (ES6)**

No external frameworks or libraries are used, ensuring the application is lightweight and runs efficiently on any device with a web browser.