# Sources for the factors Vortex uses

Every footprint in Vortex is computed from fixed factors in `src/lib/factors.ts`. This sheet shows each factor next to the closest published figure we could find, and says plainly where our value is still our own estimate. The pilot will replace the estimates with measured data.

| Factor | Value in app | Closest published figure | Status |
|---|---|---|---|
| Grid emission factor | 0.42 kg CO2e per kWh | EWEC: Abu Dhabi power emissions intensity 330 kg/MWh (0.33 kg/kWh) in 2019, falling to 190 kg/MWh by 2030 ([Zawya / EWEC](https://www.zawya.com/en/press-release/companies-news/ewec-forecasts-nearly-emissions-free-water-production-by-2031-dmecjm66)) | Our value is higher than EWEC's. It will be replaced with EWEC's latest published figure. |
| Cooling saving per +1 °C setpoint | 6% of cooling kWh | DEWA: raising the AC by 1 °C cuts cooling electricity by up to 5% ([Gulf News, Nov 2026](https://gulfnews.com/uae/how-much-electricity-could-you-save-by-raising-your-ac-thermostat-by-1c-1.500763993)) | Slightly above DEWA's figure. Will be aligned to 5% or replaced with pilot data. |
| Cooling share of electricity | 38% (Jan) to 72% (Jul/Aug) | Air conditioning is typically 65 to 70% of electricity used in Gulf homes (Prof Moncef Krarti, cited in [The National, May 2024](https://thenationalnews.com/climate/2024/05/23/how-can-the-gulf-cool-its-reliance-on-air-conditioning)) | Annual figure matches; the month-by-month profile is our own estimate. |
| Brine per litre of desalinated water | 1.3 L | Worldwide, desalination makes about 142 million m3 of brine a day for 95 million m3 of water, about 1.5 to 1 (Jones et al., 2019, *Science of the Total Environment* 657: 1343-1356, [PubMed](https://www.pubmed.gov/30677901/)) | Within the published range; reverse osmosis plants sit lower than the world average. To be checked for Al Dhafra plants. |
| Desalinated water linked to each cooling kWh | 1.9 L | No published figure found | Our own estimate. Treat it as an upper bound, see below. |

## How to read the water figure

The water figure is an estimate, not a meter reading. Abu Dhabi is separating power from water production:

- EWEC plans for reverse osmosis to supply 92% of Abu Dhabi's water by 2031, and to stop gas-fired desalination at Shuweihat S1 in Al Dhafra from 2027 ([Smart Water Magazine, Apr 2025](https://smartwatermagazine.com/news/smart-water-magazine/shuweihat-s1-shift-cogeneration-ewec-advances-decoupling-power-and-water)).
- Mirfa 2 in Al Dhafra is a 550,000 m3 per day reverse osmosis plant ([Trade Arabia, Dec 2026](https://www.tradearabia.com/News/491049/Taqa-Engie-highlight-role-of-550-000-cu-m_day-Mirfa-2-desalination-plant/IND)).

In plants that make power and water together, water output follows water demand, not each extra kWh. So saving cooling power does not remove a fixed number of litres of desalinated water. We show the water figure to make the link between cooling, power and water visible, and we will check the method with EWEC or TAQA data in the pilot.
