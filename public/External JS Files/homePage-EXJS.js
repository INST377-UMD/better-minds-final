

function currentDate(){

    const dateText = document.getElementById('date');
    const now = new Date();

    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

    let month = months[now.getMonth()];
    let weekday = weekdays[now.getDay()];
    let date = now.getDate();
    let year = now.getFullYear();

    dateText.innerHTML = `${weekday}, ${month} ${date} ${year}`;
    console.log(`${weekday}, ${month} ${date} ${year}`);
}

async function getWeatherData() {
    const ctx = document.getElementById('myChart');
    
    let latitude;
    let longitude;

    if("geolocation" in navigator) {
        try {
            const position = await new Promise((reslove, reject) =>{
                navigator.geolocation.getCurrentPosition(reslove,reject);
            });
            latitude = position.coords.latitude;
            longitude = position.coords.longitude;

            const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&hourly=temperature_2m,weather_code&current=temperature_2m,weather_code&forecast_days=1&wind_speed_unit=mph&temperature_unit=fahrenheit`

            await fetch(`${url}`)
            .then((reponse) => reponse.json())
            .then((reponseJson) => {
                    console.log(reponseJson);
                    console.log(reponseJson.current);
                    console.log(reponseJson.hourly.time);
                    console.log(reponseJson.hourly.weather_code);

                    let time =["Midnight","1:00 AM", "2:00 AM", "3:00 AM", "4:00 AM", "5:00 AM", "6:00 AM", "7:00 AM", "8:00 AM", "9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM",  "5:00 PM", "6:00 PM","7:00 PM", "8:00 PM", "9:00 PM", "10:00 PM", "11:00 PM"];
                    let tempData = reponseJson.hourly.temperature_2m;
                    const weatherContainer = document.getElementById("weather-container");
                    weatherContainer.style.display = "flex";
                    document.getElementById('weather-title').style.visibility = 'visible';
                    const weatherInnerContainer = document.getElementById("weather-inner-container");

    
                    for(i = 0; i < reponseJson.hourly.temperature_2m.length; i++){
                        let temp = reponseJson.hourly.temperature_2m[i];
                        const tempContainer = document.createElement("div");
                        tempContainer.setAttribute("class", "current-temp-info")
                        tempContainer.innerHTML = `<h1>${time[i]} - ${temp} </h1>`;
                        console.log(tempContainer);
                        weatherInnerContainer.appendChild(tempContainer);
                    }
                    
                    new Chart(ctx, {
                        type: 'bar',
                        data: {
                        labels: time,
                        datasets: [{
                            label: 'Temperature in F',
                            data: tempData,
                            borderWidth: 1,
                            backgroundColor: '#573DAC'
                        }]
                        },
                        options: {
                        scales: {
                            y: {
                            beginAtZero: true
                            }
                        }
                        }
                    });

                }
            )
        } catch (error) {
            console.log("Error: ", error.message);
        }

    } else {
        console.log("Geolocation is not supported by this browser");
    }


}
     

window.onload = currentDate();
