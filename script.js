const apiKey = "e2c598b8e929fee65458b91bd44423bd";
let isDarkMode = false;
let isCelsius = true;
let currentTemp = 0;

// 🗺️ خريطة لتحويل المدن بالعربي للإنجليزي
const cityMap = {
    
};

function toggleTheme() {
    isDarkMode = !isDarkMode;
    const app = document.getElementById('app');
    const themeIcon = document.getElementById('themeIcon');
    const themeSwitch = document.getElementById('themeSwitch');
    
    if (isDarkMode) {
        app.classList.remove('light-gradient');
        app.classList.add('dark-gradient', 'dark');
        themeSwitch.classList.add('dark');
        themeIcon.textContent = '🌙';
    } else {
        app.classList.remove('dark-gradient', 'dark');
        app.classList.add('light-gradient');
        themeSwitch.classList.remove('dark');
        themeIcon.textContent = '☀️';
    }
}

function handleSearch(event) {
    if (event.key === 'Enter') {
        searchWeather();
    }
}

async function searchWeather(cityFromParam = null) {
    const cityInput = document.getElementById('cityInput');
    const cityName = cityFromParam || cityInput.value.trim();
    
    if (!cityName) return;

    // ✅ تحويل الاسم العربي للإنجليزي لو موجود في الـ map
    let queryCity = cityMap[cityName] || cityName;
    const encodedCity = encodeURIComponent(queryCity);

    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodedCity}&appid=${apiKey}&lang=ar&units=metric`;
    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${encodedCity}&appid=${apiKey}&lang=ar&units=metric`;

    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error("City not found❌");
        const data = await response.json();

        const forecastRes = await fetch(forecastUrl);
        const forecastData = await forecastRes.json();

        const cityWeather = {
            temp: Math.round(data.main.temp),
            description: data.weather[0].description,
            icon: mapWeatherIcon(data.weather[0].main),
            humidity: data.main.humidity,
            wind: Math.round(data.wind.speed),
            pressure: data.main.pressure,
            forecast: buildForecast(forecastData.list)
        };

        updateWeatherDisplay(data.name, cityWeather);
        if (!cityFromParam) cityInput.value = '';

    } catch (error) {
        showNotification(error.message);
    }
}

function buildForecast(list) {
    const daily = {};
    list.forEach(item => {
        const date = new Date(item.dt_txt).toLocaleDateString('ar-SA', { weekday: 'long' });
        if (!daily[date]) {
            daily[date] = {
                day: date,
                icon: mapWeatherIcon(item.weather[0].main),
                min: Math.round(item.main.temp_min),
                max: Math.round(item.main.temp_max)
            };
        }
    });
    return Object.values(daily).slice(0, 5);
}

function mapWeatherIcon(main) {
    const icons = {
        Clear: "☀️",
        Clouds: "☁️",
        Rain: "🌧️",
        Drizzle: "🌦️",
        Thunderstorm: "⛈️",
        Snow: "❄️",
        Mist: "🌫️"
    };
    return icons[main] || "🌍";
}

function updateWeatherDisplay(city, data) {
    currentTemp = data.temp;
    document.getElementById('cityName').textContent = city;
    document.getElementById('temperature').textContent = isCelsius ? data.temp + '°C' : Math.round((data.temp * 9/5) + 32) + '°F';
    document.getElementById('weatherDescription').textContent = data.description;
    document.getElementById('mainWeatherIcon').textContent = data.icon;
    document.getElementById('humidity').textContent = data.humidity + '%';
    document.getElementById('windSpeed').textContent = data.wind + ' km/h';
    document.getElementById('pressure').textContent = data.pressure + ' hectopascal';
    
    updateForecast(data.forecast);
    
    const weatherCard = document.querySelector('.weather-card');
    weatherCard.classList.add('bounce-animation');
    setTimeout(() => {
        weatherCard.classList.remove('bounce-animation');
    }, 1000);
}

function updateForecast(forecast) {
    const container = document.getElementById('forecastContainer');
    container.innerHTML = '';
    
    forecast.forEach((day, index) => {
        const card = document.createElement('div');
        card.className = 'forecast-card bg-white/20 dark:bg-gray-700/20 glassmorphism rounded-xl p-3 text-center cursor-pointer';
        card.onclick = () => showForecastDetail(day, index);
        card.innerHTML = `
            <p class="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2">${day.day}</p>
            <div class="text-2xl mb-2">${day.icon}</div>
            <p class="text-xs text-gray-600 dark:text-gray-400">${day.max}°</p>
            <p class="text-xs text-gray-500 dark:text-gray-500">${day.min}°</p>
        `;
        container.appendChild(card);
    });
}

function animateWeatherIcon() {
    const icon = document.getElementById('mainWeatherIcon');
    icon.classList.add('bounce-animation');
    setTimeout(() => {
        icon.classList.remove('bounce-animation');
    }, 1000);
}

function showDetailInfo(type) {
    const messages = {
        humidity: 'Humidity refers to the amount of water vapor in the air. 💧',
        wind: 'Wind speed is moderate today. 🌬️',
        pressure: 'The atmospheric pressure is at normal levels. 📊'
    };
    showNotification(messages[type]);
}

function showForecastDetail(day, index) {
    const card = document.querySelectorAll('.forecast-card')[index];
    card.classList.add('bounce-animation');
    setTimeout(() => {
        card.classList.remove('bounce-animation');
    }, 1000);
    showNotification(`${day.day}: ${day.icon} Day Max${day.max}° Day Min ${day.min}°`);
}

function refreshWeather() {
    const weatherCard = document.querySelector('.weather-card');
    const icon = document.getElementById('mainWeatherIcon');
    
    weatherCard.classList.add('pulse-animation');
    icon.classList.add('rotate-animation');
    
    setTimeout(() => {
        weatherCard.classList.remove('pulse-animation');
        icon.classList.remove('rotate-animation');
        showNotification('Weather data updated!☀️');
    }, 500);
}

function toggleTemperatureUnit() {
    const tempElement = document.getElementById('temperature');
    tempElement.classList.add('rotate-animation');
    
    isCelsius = !isCelsius;
    
    if (isCelsius) {
        tempElement.textContent = currentTemp + '°C';
        showNotification('Converted to Celsius! 🌡️');
    } else {
        const fahrenheit = Math.round((currentTemp * 9/5) + 32);
        tempElement.textContent = fahrenheit + '°F';
        showNotification('Converted to fahrenheit! 🌡️');
    }
    
    setTimeout(() => {
        tempElement.classList.remove('rotate-animation');
    }, 500);
}

function showNotification(message) {
    const existingNotification = document.getElementById('notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    const notification = document.createElement('div');
    notification.id = 'notification';
    notification.className = 'fixed top-4 left-1/2 transform -translate-x-1/2 bg-blue-500 dark:bg-purple-600 text-white px-6 py-3 rounded-full shadow-lg z-50 transition-all duration-300';
    notification.style.opacity = '0';
    notification.style.transform = 'translate(-50%, -20px)';
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.opacity = '1';
        notification.style.transform = 'translate(-50%, 0)';
    }, 100);
    
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translate(-50%, -20px)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 300);
    }, 3000);
}

function initApp() {
    const currentDate = new Date().toLocaleDateString('ar-SA', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    document.getElementById('currentDate').textContent = currentDate;

    // 👇 تحميل افتراضي لمدينة القاهرة أول ما الصفحة تفتح
    searchWeather("cairo");
}

initApp();


