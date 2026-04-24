import React, { useState } from "react";

const CitySearchDropdown = ({ cities, selectedCity, onSelect }) => {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);

  const filteredCities = cities.filter(city =>
    city.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="city-dropdown">
      
      {/* Selected city */}
      <div
        className="city-selected"
        onClick={() => setOpen(!open)}
      >
        {selectedCity || "All Cities"}
      </div>

      {open && (
        <div className="city-dropdown-panel">

          {/* Search box */}
          <input
            type="text"
            placeholder="Search city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="city-search-input"
          />

          {/* City list */}
          <div className="city-list">
            {filteredCities.map(city => (
              <div
                key={city}
                className="city-option"
                onClick={() => {
                  onSelect(city);
                  setOpen(false);
                  setSearch("");
                }}
              >
                {city}
              </div>
            ))}
          </div>

        </div>
      )}
    </div>
  );
};

export default CitySearchDropdown;