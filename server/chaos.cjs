/* eslint-disable no-console */
/**
 * Учебный chaos-middleware для json-server.
 * С заданной вероятностью (CHAOS_RATE) ломает любой не-GET запрос,
 * возвращая 500 и тело { error: 'Учебный сбой сервера' }.
 * Это позволяет проверить оптимистичные обновления и откаты.
 */
module.exports = (req, res, next) => {
  const isMutating = req.method !== 'GET';
  const rate = Number(process.env.CHAOS_RATE ?? 0);

  if (isMutating && Math.random() < rate) {
    console.warn(`[chaos] Имитация сбоя для ${req.method} ${req.url}`);
    return res.status(500).json({ error: 'Учебный сбой сервера' });
  }

  return next();
};
