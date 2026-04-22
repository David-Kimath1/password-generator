# PassGen - Smart Password Generator

A password generator that adapts to different website requirements. Create strong passwords that meet specific rules for any service.

## Features

- Website-specific presets (Netflix, Gmail, Banking, etc.)
- Save custom presets for any website
- Real-time password strength meter
- Advanced requirements enforcement:
  - Minimum numbers and symbols count
  - No repeating characters option
  - No sequential characters option (abc, 123)
  - Avoid ambiguous characters (il1Lo0O)
  - Custom symbol sets
- Password history with copy and reuse
- One-click copy to clipboard
- Keyboard shortcut (Space) to generate new password
- All data saved locally in your browser

## How to Use

1. Open `index.html` in any modern browser
2. Select a preset or customize your own rules
3. Click the refresh button or press Space to generate
4. Click copy button to save to clipboard
5. Save your rules as a preset for future use

## Project Structure
password-generator/
├── index.html # Main application
├── css/
│ └── style.css # Styling
├── js/
│ └── app.js # Password generation logic
└── README.md # Documentation


## Technologies

- HTML5
- CSS3 (Flexbox, Grid, Custom Properties)
- Vanilla JavaScript (ES6+)
- Local Storage API

## Browser Support

Works on all modern browsers: Chrome, Firefox, Safari, Edge

## Privacy

All password generation happens locally in your browser. No data is sent to any server. Presets and history are stored only on your device.

## License

MIT
