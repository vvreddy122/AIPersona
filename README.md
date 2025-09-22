# 🎮 Financial Literacy Game - AI Personas

An immersive financial literacy game featuring 4 distinct AI personas that provide different perspectives on financial decisions. Users can interact with each persona, ask financial questions, and explore "what if" scenarios to understand different approaches to money management.

![Financial Literacy Game](https://img.shields.io/badge/React-18-blue) ![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue) ![Vite](https://img.shields.io/badge/Vite-5.0-purple) ![Framer Motion](https://img.shields.io/badge/Framer%20Motion-12.0-pink)

## ✨ Features

### 👥 Four Financial Personas
- **💰 Saver Sam** - Conservative & Risk-Averse
- **📈 Investor Ivy** - Growth-Oriented & Strategic  
- **📊 Planner Priya** - Analytical & Methodical
- **🔍 Over-Analyzer Omar** - Detail-Obsessed & Cautious

### 🎯 Interactive Features
- **Real-time Q&A** with all personas
- **Speech synthesis** with unique voices for each persona
- **"What if?" branching** - explore different scenarios
- **Decision narrowing** - focus on specific persona advice
- **Animated chat panel** with message history
- **Visual feedback** - personas glow when focused

### 🎨 Beautiful Design
- **Gradient backgrounds** with professional styling
- **Smooth animations** using Framer Motion
- **Responsive layout** for all screen sizes
- **Interactive cards** with hover effects
- **Modern UI** with proper spacing and typography

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/financial-literacy-game.git
cd financial-literacy-game
```

2. **Install dependencies**
```bash
npm install
```

3. **Start the development server**
```bash
npm run dev
```

4. **Open your browser** and navigate to `http://localhost:3000`

### Building for Production

```bash
npm run build
```

## 🎮 How to Play

1. **Ask a Question** - Type a financial question in the input field
2. **Get Multiple Perspectives** - All 4 personas respond with unique viewpoints
3. **Focus on One Persona** - Click on any persona card to focus only on their advice
4. **Explore Scenarios** - Use "What if?" to see how personas modify their advice
5. **Listen to Responses** - Use the "Speak" button to hear responses read aloud
6. **View History** - Toggle the chat panel to see all previous Q&A

## 📁 Project Structure

```
src/
├── components/
│   ├── SimpleWorkingArena.tsx  # Main game component
│   ├── Arena.tsx              # 3D version (future enhancement)
│   ├── ChatPanel.tsx          # Chat interface
│   ├── VirtualJoystick.tsx    # Mobile controls
│   └── AnalyticsTracker.tsx   # Decision tracking
├── personas.ts                # Persona data and utilities
├── App.tsx                   # Main app component
├── main.tsx                  # Entry point
└── index.css                 # Global styles
```

## 🛠️ Technologies Used

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Framer Motion** - Animations
- **Web Speech API** - Text-to-speech
- **CSS3** - Styling and animations

## 🎯 Research Features

This game is designed for financial literacy research and tracks:
- Which personas users interact with most
- Decision-making patterns and preferences
- "What if?" scenario usage
- Focus patterns and persona selection
- User journey through financial decision-making

## 🔧 Customization

### Adding New Personas
Edit `src/personas.ts` to add new personas:

```typescript
{
  id: 'new-persona',
  name: 'New Persona',
  style: 'Unique Style',
  reasoning: 'Decision-making approach',
  exampleAnswers: ['Answer 1', 'Answer 2', 'Answer 3'],
  color: '#FF5733',
  position: [x, y, z]
}
```

### Modifying Styling
- **Global styles**: `src/index.css`
- **Component styles**: Inline styles in `SimpleWorkingArena.tsx`
- **Animations**: Framer Motion configurations

## 📊 Analytics

The app includes built-in analytics tracking:
- Persona selection patterns
- Question types and responses
- User interaction flows
- Decision-making timelines

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Financial literacy education community
- React and TypeScript communities
- Framer Motion for smooth animations
- Web Speech API for accessibility

## 📞 Support

If you have any questions or need help, please:
- Open an issue on GitHub
- Contact the maintainers
- Check the documentation

---

**Made with ❤️ for financial literacy education**
