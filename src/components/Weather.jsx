import { useEffect, useState } from "react";
import AsyncSelect from "react-select/async";

export const Weather = () => {
  const [cityData, setCityData] = useState([]);
  const [selectedCity, setSelectedCity] = useState(null);
  const [weatherData, setWeatherData] = useState(null);

  // Load JSON file once on mount
  useEffect(() => {
    fetch("city.list.json/city.list.json")
      .then((res) => res.json())
      .then((data) => {
        setCityData(data);
      })
      .catch((error) => console.error("Fetch error:", error));
  }, []);
  // Load JSON file once on mount
  useEffect(() => {
    if (selectedCity) {
      fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${selectedCity.value.lat}&lon=${selectedCity.value.lon}&appid=b3f40eaccafca546dbd5b7679a65e52f`
      )
        .then((res) => res.json())
        .then((data) => {
          setWeatherData(data);
        });
    }
  }, [selectedCity]);
  let weatherDetails = null;
  const formatTime = (timeStamp, timezone, locale = "en-US") => {
    let localDate = new Date((timeStamp + timezone) * 1000);
    return localDate.toLocaleTimeString(locale, {
      timeZone: "UTC",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };
  if (weatherData) {
    console.log(weatherData);
    const desc = weatherData.weather[0].description;
    const captalize = desc
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
    weatherDetails = (
      <>
        <table className="table table-striped">
          <tbody>
            <tr>
              <td>
                <b>📍 Location : </b>
              </td>
              <td>
                {weatherData.name}, {weatherData.sys.country}
              </td>
            </tr>
            <tr>
              <td>
                <b>🌡 Temprature : </b>
              </td>
              <td>
                {weatherData.main.temp > 273.15
                  ? (weatherData.main.temp - 273.15).toFixed(1) + " °C"
                  : ""}
              </td>
            </tr>
            <tr>
              <td>
                <b>🌡 Feels Like : </b>
              </td>
              <td>
                {weatherData.main.feels_like > 273.15
                  ? (weatherData.main.feels_like - 273.15).toFixed(1) + " °C"
                  : ""}
              </td>
            </tr>
            <tr>
              <td>
                <img
                  width={"30px"}
                  src={`https://openweathermap.org/img/wn/${weatherData.weather[0].icon}@2x.png`}
                  alt={weatherData.weather[0].description}
                />
                <b>Condition : </b>
              </td>
              <td>
                {captalize}
                <img
                  width={"30px"}
                  src={`https://openweathermap.org/img/wn/${weatherData.weather[0].icon}@2x.png`}
                  alt={weatherData.weather[0].description}
                />
              </td>
            </tr>
            <tr>
              <td>
                <b>💧 Humidity : </b>
              </td>
              <td>{weatherData.main.humidity}%</td>
            </tr>
            <tr>
              <td>
                <b>🌅 Sunrise:</b>
              </td>
              <td>
                {formatTime(weatherData.sys.sunrise, weatherData.timezone)}
              </td>
            </tr>
            <tr>
              <td>
                <b>🌇 Sunset:</b>
              </td>
              <td>
                {formatTime(weatherData.sys.sunset, weatherData.timezone)}
              </td>
            </tr>
            <tr>
              <td>
                <b>👁 Visibility:</b>
              </td>
              <td>{(weatherData.visibility / 1000).toFixed(2)} km</td>
            </tr>
            <tr>
              <td>
                <b>💨 Wind:</b>
              </td>
              <td>{weatherData.wind.speed} m/s</td>
            </tr>
            <tr>
              <td>
                <b>☁ Cloudiness:</b>
              </td>
              <td>{weatherData.clouds.all}%</td>
            </tr>

            <tr>
              <td>
                <b>📈 Pressure:</b>
              </td>
              <td>{weatherData.main.pressure} hPa</td>
            </tr>
          </tbody>
        </table>
      </>
    );
  }
  // Search function (filters from already-loaded data)
  const loadOptions = (inputValue) => {
    return new Promise((resolve) => {
      if (!inputValue) {
        resolve([]); // no search yet
        return;
      }

      const filtered = cityData
        .filter((city) =>
          city.name.toLowerCase().includes(inputValue.toLowerCase())
        )
        .slice(0, 50) // limit results to avoid lag
        .map((city) => ({
          value: { lat: city.coord.lat, lon: city.coord.lon },
          label: `${city.name} (${[city.state, city.country]
            .filter(Boolean)
            .join(" - ")})`,
        }));

      resolve(filtered);
    });
  };
  const defaultOptions = cityData.slice(0, 100).map((city) => ({
    value: { lat: city.coord.lat, lon: city.coord.lon },
    label: `${city.name} (${[city.state, city.country]
      .filter(Boolean)
      .join(" - ")})`,
  }));
  return (
    <>
      <div>
        <div style={{ width: "400px" }}>
          <AsyncSelect
            cacheOptions
            loadOptions={loadOptions}
            onChange={setSelectedCity}
            placeholder="Type a city..."
            isSearchable
            defaultOptions={defaultOptions}
          />

          {/* {selectedCity && (
            <p style={{ marginTop: "10px" }}>
              Selected City: <strong>{selectedCity.label}</strong>
              <br></br>
              Selected Coordinate: <strong>{selectedCity.value.lat}</strong>
            </p>
          )} */}
        </div>
        <br></br>

        <div className="card">
          {/* <div className="card-title">Weather</div> */}
          {weatherDetails === null && selectedCity != null ? (
            <div>Loading...</div>
          ) : (
            <div className="card-body">{weatherDetails}</div>
          )}
        </div>
        {/* { != null ? weatherData.weather[0].description : ""} */}
      </div>
    </>
  );
};
