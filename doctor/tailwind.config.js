/** @type {import('tailwindcss').Config} */
module.exports = {
  // Include all files inside src/ that contain NativeWind classes.
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {},
  },
  plugins: [],
};
