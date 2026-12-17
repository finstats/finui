// FinUI create: a picker for every axis of presets.json, a live preview drawn with FinUI's own stylesheet and the
// preset's tokens (in frames of their own, so nothing of this page reaches in), and the one line that takes it home.
// A static page: the preset is worked out here, by the same module the installer's files come from, and the code is kept
// in the address. Made of FinUI; create.css only lays it out (a test holds it to that).

import '../preact';
import { createRoot } from 'react-dom/client';
import { Create } from './create';

createRoot(document.getElementById('create')!).render(<Create />);
