/**
 * Limitador de FPS sobre requestAnimationFrame.
 *
 * El navegador entrega cuadros al ritmo del monitor (por ejemplo 144 Hz = 6,94 ms).
 * Si el siguiente plazo se calcula como `t + intervalo`, el error de cada cuadro se
 * acumula: con tope 120 en un monitor de 144 Hz se dibuja uno de cada dos cuadros
 * (~72 FPS con ritmo irregular). Aquí el plazo avanza de intervalo en intervalo
 * desde el anterior, así que el promedio queda en min(tope, Hz del monitor).
 *
 * Devuelve el nuevo plazo si toca dibujar en `t`, o null si hay que saltar el cuadro.
 */
export function nextFrameDeadline(t: number, deadline: number, intervalMs: number): number | null {
  // Tolerancia: medio cuadro de un monitor de 240 Hz, para absorber el jitter de rAF.
  const tolerance = 2;
  if (deadline > 0 && t + tolerance < deadline) return null;
  let next = (deadline > 0 ? deadline : t) + intervalMs;
  // Si nos quedamos atrás (pestaña oculta, pico de carga), no intentamos recuperar en ráfaga.
  if (next < t) next = t + intervalMs;
  return next;
}
