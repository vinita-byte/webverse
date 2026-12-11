// Popular Google Fonts. A font loads from Google only when someone picks it.
export const GOOGLE_FONTS = [
  'Inter', 'Roboto', 'Open Sans', 'Lato', 'Montserrat', 'Poppins', 'Raleway', 'Nunito', 'Ubuntu', 'Oswald',
  'Playfair Display', 'Merriweather', 'Lora', 'PT Serif', 'Cormorant Garamond', 'EB Garamond', 'Libre Baskerville',
  'Crimson Text', 'Bitter', 'Source Serif 4', 'Fraunces', 'DM Serif Display', 'Bebas Neue', 'Anton', 'Archivo',
  'Barlow', 'Work Sans', 'Manrope', 'DM Sans', 'Outfit', 'Plus Jakarta Sans', 'Sora', 'Space Grotesk',
  'IBM Plex Sans', 'IBM Plex Mono', 'JetBrains Mono', 'Fira Code', 'Source Code Pro', 'Pacifico', 'Lobster',
  'Dancing Script', 'Caveat', 'Satisfy', 'Righteous', 'Permanent Marker', 'Shadows Into Light', 'Abril Fatface',
  'Josefin Sans', 'Quicksand', 'Comfortaa', 'Kanit', 'Rubik', 'Noto Sans', 'Exo 2', 'Varela Round', 'Cabin',
  'Hind', 'Mukta', 'Titillium Web',
]

export const googleCss = (family: string) =>
  `https://fonts.googleapis.com/css2?family=${family.replace(/ /g, '+')}:ital,wght@0,400;0,700;1,400;1,700&display=swap`

