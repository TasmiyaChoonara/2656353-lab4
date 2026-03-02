const input = document.getElementById('country-input');
const button = document.getElementById('search-btn');
const spinner = document.getElementById('loading-spinner');
const countryInfo = document.getElementById('country-info');
const borderingSection = document.getElementById('bordering-countries');
const errorMessage = document.getElementById('error-message');

async function searchCountry(countryName) {
    try {
        if (!countryName.trim()) {
            throw new Error("Please enter a country name.");
        }

        errorMessage.classList.add('hidden');
        countryInfo.classList.add('hidden');
        borderingSection.classList.add('hidden');
        borderingSection.innerHTML = '';
        spinner.classList.remove('hidden');

        const response = await fetch(`https://restcountries.com/v3.1/name/${countryName}`);
        
        if (!response.ok) {
            throw new Error("Country not found.");
        }

        const data = await response.json();
        const country = data[0];

        countryInfo.innerHTML = `
            <h2>${country.name.common}</h2>
            <p><strong>Capital:</strong> ${country.capital ? country.capital[0] : "N/A"}</p>
            <p><strong>Population:</strong> ${country.population.toLocaleString()}</p>
            <p><strong>Region:</strong> ${country.region}</p>
            <img src="${country.flags.svg}" alt="${country.name.common} flag" width="150">
        `;

        countryInfo.classList.remove('hidden');

        if (country.borders && country.borders.length > 0) {
            const borderPromises = country.borders.map(code =>
                fetch(`https://restcountries.com/v3.1/alpha/${code}`)
                    .then(res => res.json())
            );

            const borderData = await Promise.all(borderPromises);

            borderData.forEach(borderCountry => {
                const border = borderCountry[0];

                const borderDiv = document.createElement('div');
                borderDiv.innerHTML = `
                    <p>${border.name.common}</p>
                    <img src="${border.flags.svg}" alt="${border.name.common} flag" width="80">
                `;

                borderingSection.appendChild(borderDiv);
            });

            borderingSection.classList.remove('hidden');
        } else {
            borderingSection.innerHTML = "<p>No bordering countries.</p>";
            borderingSection.classList.remove('hidden');
        }

    } catch (error) {
        errorMessage.textContent = error.message;
        errorMessage.classList.remove('hidden');
    } finally {
        spinner.classList.add('hidden');
    }
}

button.addEventListener('click', () => {
    searchCountry(input.value);
});

input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        searchCountry(input.value);
    }
});
