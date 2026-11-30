import { createElement } from 'react';
import htm from 'htm';

// `html` remplace le JSX : html`<${Composant} prop=${valeur} />`
export const html = htm.bind(createElement);
