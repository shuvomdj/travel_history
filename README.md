# Travel History

An Android app that shows the countries you have visited in green on a globe, and what percentage of the world that is.

<img src="docs/home.png" width="260" alt="Home page with a globe and 5.6% of the world"> <img src="docs/map.png" width="260" alt="World map zoomed to Europe">

The countries in the screenshots are samples.

## What it does

- Spin the globe and tap a country to mark it as visited
- Percentage of 197 countries: the 193 UN members plus Kosovo, Palestine, Taiwan and Vatican City
- Flat map with zoom and progress for each continent
- Searchable country list, with undo
- Works offline. It asks for no permissions, and your countries stay on your phone

Needs Android 8 or newer.

## Build it

With JDK 17 or newer, Gradle 8.9 or newer and the Android SDK (platform 35):

```
gradle assembleDebug
```

The app is then in `app/build/outputs/apk/debug/`. You can also open the folder in Android Studio.

The app is one page, `app/src/main/assets/index.html`, shown by `MainActivity.java`. The scripts in `tools/` generated the map data and the icon.

## Credits

- Map shapes: [Natural Earth](https://www.naturalearthdata.com/) (public domain), through [world-atlas](https://github.com/topojson/world-atlas)
- Country data: [mledoze/countries](https://github.com/mledoze/countries), under the Open Database License (ODbL)
- [D3](https://d3js.org/) (ISC licence)
- [Overpass](https://github.com/RedHatOfficial/Overpass) font (SIL Open Font License)
