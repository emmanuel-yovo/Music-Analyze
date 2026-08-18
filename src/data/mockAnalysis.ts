export const mockAnalysis = {
  key: "E Major",
  root: "E",
  mode: "major",
  confidence: 0.91,
  scale: [
    "E",
    "F#",
    "G#",
    "A",
    "B",
    "C#",
    "D#"
  ],
  tempo: 96,
  duration: 252.0,
  // Les beats et mesures seront générés dynamiquement par les utilitaires
  // en fonction du tempo et de la durée réelle de l'audio chargé
  chords: [
    { start: 0, end: 5, chord: "E" },
    { start: 5, end: 10, chord: "C#m" },
    { start: 10, end: 15, chord: "A" },
    { start: 15, end: 20, chord: "B" },
    { start: 20, end: 25, chord: "E" },
    { start: 25, end: 30, chord: "G#m" },
    { start: 30, end: 32.5, chord: "F#m" },
    { start: 32.5, end: 35, chord: "B7" },
    { start: 35, end: 40, chord: "Cmaj7" },
    { start: 40, end: 45, chord: "Am7" },
    { start: 45, end: 50, chord: "Dsus4" },
    { start: 50, end: 55, chord: "G" },
    { start: 55, end: 57.5, chord: "Cdim" },
    { start: 57.5, end: 65, chord: "E" },
    { start: 65, end: 75, chord: "C#m" },
    { start: 75, end: 85, chord: "A" },
    { start: 85, end: 95, chord: "B" },
    { start: 95, end: 105, chord: "E" },
    { start: 105, end: 115, chord: "G#m" },
    { start: 115, end: 125, chord: "F#m" },
    { start: 125, end: 150, chord: "B7" },
    { start: 150, end: 200, chord: "Cmaj7" },
    { start: 200, end: 252, chord: "E" }
  ]
};
