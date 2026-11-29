/**
 * El saludo de la página: el texto con el que se recibe al visitante.
 *
 * Antes del 1 de diciembre no hay ninguna puerta que abrir, así que el saludo
 * sustituye a la entrada: avisa de que el Adviento está a punto de empezar y
 * de cuándo se abre la primera puerta.
 *
 * A partir del 1 de diciembre se vuelve al saludo de siempre.
 */

import { CONFIG } from '../../data/configuration.js';
import { daysBetween } from '../../utils/dateUtils.js';

/** Saludo de los días en los que ya hay puertas que abrir. */
export const DEFAULT_GREETING = {
  title: 'Camina con nosotros hacia Belén',
  text:
    'Cada día, este calendario te acompaña con una reflexión, una oración, un ' +
    'reto y pequeños juegos para preparar el corazón. Ábrelas a medida que ' +
    'llega su fecha y deja que la luz de Adviento entre en tu casa.',
};

/**
 * @typedef {object} Greeting
 * @property {boolean} waiting Si el Adviento todavía no ha comenzado.
 * @property {string} title
 * @property {string} text
 */

/**
 * Devuelve el saludo que corresponde a la fecha.
 *
 * @param {string} dateKey Fecha en formato YYYY-MM-DD.
 * @returns {Greeting}
 */
export function getGreetingForDate(dateKey) {
  const { adventStart, calendarStart } = CONFIG.dates;

  // Todavía no ha comenzado el Adviento.
  if (dateKey < adventStart) {
    const dias = daysBetween(dateKey, adventStart);
    return {
      waiting: true,
      title: 'El Adviento está a punto de empezar',
      text:
        dias === 1
          ? 'Mañana comienza el Adviento. Te esperamos para caminar juntos hacia Belén.'
          : `Faltan ${dias} días para el Adviento. Te esperamos para caminar juntos hacia Belén.`,
    };
  }

  // El Adviento ya comenzó, pero las puertas todavía no.
  if (dateKey < calendarStart) {
    if (daysBetween(dateKey, calendarStart) === 1) {
      return {
        waiting: true,
        title: 'Mañana se abre la primera puerta',
        text:
          'El 1 de diciembre comienza el Adviento. Te esperamos para abrir ' +
          'las 24 puertas de Belén, una cada día.',
      };
    }

    return {
      waiting: true,
      title: 'Hoy comienza nuestro Adviento',
      text:
        'Las puertas de Belén se abrirán el 1 de diciembre, una cada día. ' +
        'Te esperamos.',
    };
  }

  return { waiting: false, ...DEFAULT_GREETING };
}

/**
 * Aplica el saludo a la interfaz.
 *
 * @param {object} elements
 * @param {HTMLElement} elements.hero   La sección del saludo.
 * @param {HTMLElement} elements.title  El título del saludo.
 * @param {HTMLElement} elements.text   El párrafo del saludo.
 * @param {string} dateKey
 */
export function updateGreeting(elements, dateKey) {
  const { hero, title, text } = elements;
  if (!hero || !title || !text) return;

  const greeting = getGreetingForDate(dateKey);

  hero.classList.toggle('is-waiting', greeting.waiting);
  title.textContent = greeting.title;
  text.textContent = greeting.text;
}

export default updateGreeting;
