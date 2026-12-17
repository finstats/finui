// The FinUI site: a landing that shows FinUI on a page you restyle, an index of every block and component, a workbench
// for each (the example, its switches and the list of its kind on one screen) and the foundation (tokens and icons).
// It is made of FinUI: every part a person sees is one of FinUI's components, and gallery.css only lays them out (a test
// holds it to that). Invented data only.

import '../preact';
import { createRoot } from 'react-dom/client';
import { Gallery } from './gallery';

createRoot(document.getElementById('demo')!).render(<Gallery />);
