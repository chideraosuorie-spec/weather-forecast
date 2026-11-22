const searchForm = document.getElementById('search-form');
        const cityInput = document.getElementById('city-input');
        const statusEl = document.getElementById('status');
        const weatherContent = document.getElementById('weather-content');

        const cityDisplay = document.getElementById('city-display');
        const weatherDesc = document.getElementById('weather-desc');
        const tempDisplay = document.getElementById('temp-display');
        const weatherIcon = document.getElementById('weather-icon');
        const humidityDisplay = document.getElementById('humidity-display');
        const windDisplay = document.getElementById('wind-display');
        const precipDisplay = document.getElementById('precip-display');
        const forecastGrid = document.getElementById('forecast-grid');

        // WMO Weather Interpretation Code map
        const weatherCodes = {
            0: { desc: 'Clear sky', icon: '01d' },
            1: { desc: 'Mainly clear', icon: '02d' },
            2: { desc: 'Partly cloudy', icon: '03d' },
            3: { desc: 'Overcast', icon: '04d' },
            45: { desc: 'Foggy', icon: '50d' },
            48: { desc: 'Depositing rime fog', icon: '50d' },
            51: { desc: 'Light drizzle', icon: '09d' },
            53: { desc: 'Moderate drizzle', icon: '09d' },
            55: { desc: 'Dense drizzle', icon: '09d' },
            61: { desc: 'Slight rain', icon: '10d' },
            63: { desc: 'Moderate rain', icon: '10d' },
            65: { desc: 'Heavy rain', icon: '10d' },
            71: { desc: 'Slight snowfall', icon: '13d' },
            73: { desc: 'Moderate snowfall', icon: '13d' },
            75: { desc: 'Heavy snowfall', icon: '13d' },
            95: { desc: 'Thunderstorm', icon: '11d' }
        };

        searchForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const city = cityInput.value.trim();
            if (!city) return;

            showStatus('Fetching coordinates...', false);

            try {
                // Step 1: Geocoding (Convert city name to lat/long)
                const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
                const geoRes = await fetch(geoUrl);
                const geoData = await geoRes.json();

                if (!geoData.results || geoData.results.length === 0) {
                    throw new Error('City not found. Please try another search.');
                }

                const { latitude, longitude, name, country } = geoData.results[0];

                showStatus('Fetching weather data...', false);

                // Step 2: Fetch Current & 5-Day Forecast Weather
                const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`;
                const weatherRes = await fetch(weatherUrl);
                const weatherData = await weatherRes.json();

                // Render Data
                renderDashboard(`${name}, ${country}`, weatherData);
                statusEl.classList.add('hidden');
                weatherContent.classList.remove('hidden');

            } catch (err) {
                showStatus(err.message, true);
            }
        });

        function renderDashboard(cityName, data) {
            const current = data.current;
            const daily = data.daily;

            // Current Weather UI Updates
            cityDisplay.textContent = cityName;
            
            const codeInfo = weatherCodes[current.weather_code] || { desc: 'Unknown', icon: '03d' };
            weatherDesc.textContent = codeInfo.desc;
            weatherIcon.src = `https://openweathermap.org/img/wn/${codeInfo.icon}@2x.png`;
            
            tempDisplay.textContent = `${Math.round(current.temperature_2m)}°C`;
            humidityDisplay.textContent = `${current.relative_humidity_2m}%`;
            windDisplay.textContent = `${current.wind_speed_10m} km/h`;
            precipDisplay.textContent = `${current.precipitation} mm`;

            // 5-Day Forecast Rendering
            forecastGrid.innerHTML = '';
            for (let i = 0; i < 5; i++) {
                const date = new Date(daily.time[i]);
                const dayName = i === 0 ? 'Today' : date.toLocaleDateString('en-US', { weekday: 'short' });
                const dayCode = daily.weather_code[i];
                const dayIcon = (weatherCodes[dayCode] || { icon: '03d' }).icon;
                const maxTemp = Math.round(daily.temperature_2m_max[i]);

                const card = document.createElement('div');
                card.className = 'forecast-card';
                card.innerHTML = `
                    <div class="day">${dayName}</div>
                    <img src="https://openweathermap.org/img/wn/${dayIcon}.png" alt="forecast icon">
                    <div class="forecast-temp">${maxTemp}°C</div>
                `;
                forecastGrid.appendChild(card);
            }
        }

        function showStatus(message, isError) {
            weatherContent.classList.add('hidden');
            statusEl.classList.remove('hidden');
            statusEl.textContent = message;
            if (isError) {
                statusEl.classList.add('error-msg');
            } else {
                statusEl.classList.remove('error-msg');
            }
        }
