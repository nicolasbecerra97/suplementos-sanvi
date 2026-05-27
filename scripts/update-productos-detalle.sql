-- ============================================================
-- 1. Agregar columnas extra a productos (si no existen)
-- ============================================================
ALTER TABLE productos
  ADD COLUMN IF NOT EXISTS beneficios  text[],
  ADD COLUMN IF NOT EXISTS modo_uso    text,
  ADD COLUMN IF NOT EXISTS ingredientes text,
  ADD COLUMN IF NOT EXISTS peso_neto   text,
  ADD COLUMN IF NOT EXISTS sabores     text[];

-- ============================================================
-- 2. Crear tabla producto_variantes (si no existe)
-- ============================================================
CREATE TABLE IF NOT EXISTS producto_variantes (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  producto_id     uuid REFERENCES productos(id) ON DELETE CASCADE NOT NULL,
  sabor           text NOT NULL,
  stock           int  NOT NULL DEFAULT 0,
  precio_especial numeric,
  activo          boolean NOT NULL DEFAULT true
);
CREATE INDEX IF NOT EXISTS idx_variantes_producto ON producto_variantes(producto_id);

-- ============================================================
-- 3. Habilitar RLS y política de lectura pública
-- ============================================================
ALTER TABLE producto_variantes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "variantes_public_read" ON producto_variantes;
CREATE POLICY "variantes_public_read"
  ON producto_variantes FOR SELECT
  USING (true);

-- ============================================================
-- 4. Actualizar productos por categoría con datos de ejemplo
--    Ajustá los nombres/categorías según tu catálogo real
-- ============================================================

-- PROTEÍNAS
UPDATE productos
SET
  peso_neto   = '2 kg (66 servicios)',
  beneficios  = ARRAY[
    'Aumenta y mantiene la masa muscular',
    'Recuperación rápida post-entrenamiento',
    '24 g de proteína por servicio',
    'Bajo en grasas y carbohidratos'
  ],
  modo_uso    = 'Mezclar 1 scoop (30 g) en 250 ml de agua o leche fría. Consumir inmediatamente después del entrenamiento o entre comidas.',
  ingredientes = 'Concentrado de proteína de suero de leche, cacao en polvo (sabor chocolate), sucralosa, lecitina de soja.',
  sabores     = ARRAY['Chocolate', 'Vainilla', 'Frutilla', 'Sin sabor']
WHERE
  categoria_id IN (SELECT id FROM categorias WHERE slug = 'proteinas')
  AND activo = true;

-- CREATINAS
UPDATE productos
SET
  peso_neto   = '300 g (60 servicios)',
  beneficios  = ARRAY[
    'Aumenta la fuerza y potencia muscular',
    'Mejora el rendimiento en ejercicios de alta intensidad',
    'Favorece la recuperación muscular',
    'Monohidrato de creatina puro 99,9 %'
  ],
  modo_uso    = 'Disolver 1 scoop (5 g) en 250 ml de agua. Consumir antes o después del entrenamiento. Durante la fase de carga: 4 servicios diarios por 5 días.',
  ingredientes = 'Monohidrato de creatina (Creapure®).',
  sabores     = NULL
WHERE
  categoria_id IN (SELECT id FROM categorias WHERE slug = 'creatinas')
  AND activo = true;

-- PRE-ENTRENO
UPDATE productos
SET
  peso_neto   = '300 g (30 servicios)',
  beneficios  = ARRAY[
    'Energía y enfoque mental inmediatos',
    'Aumenta la resistencia y el bombeo muscular',
    'Reduce la fatiga durante el entrenamiento',
    'Con cafeína, beta-alanina y citrulina'
  ],
  modo_uso    = 'Mezclar 1 scoop (10 g) en 300 ml de agua fría. Consumir 20-30 minutos antes del entrenamiento. No exceder 1 servicio diario.',
  ingredientes = 'L-Citrulina malato, beta-alanina, cafeína anhidra, taurina, vitamina B6, sucralosa.',
  sabores     = ARRAY['Sandía', 'Frutos rojos', 'Limón']
WHERE
  categoria_id IN (SELECT id FROM categorias WHERE slug = 'pre-entreno')
  AND activo = true;

-- VITAMINAS
UPDATE productos
SET
  peso_neto   = '60 cápsulas',
  beneficios  = ARRAY[
    'Refuerza el sistema inmunológico',
    'Mejora la energía y reduce el cansancio',
    'Antioxidante natural',
    'Dosis diaria en una sola cápsula'
  ],
  modo_uso    = 'Tomar 1 cápsula diaria con el desayuno o la comida principal. No superar la dosis recomendada.',
  ingredientes = 'Vitamina C, Vitamina D3, Vitamina B12, Zinc, Magnesio, celulosa microcristalina (cápsula vegetal).',
  sabores     = NULL
WHERE
  categoria_id IN (SELECT id FROM categorias WHERE slug = 'vitaminas')
  AND activo = true;

-- AMINOÁCIDOS
UPDATE productos
SET
  peso_neto   = '300 g (60 servicios)',
  beneficios  = ARRAY[
    'Previene el catabolismo muscular',
    'Acelera la recuperación post-entrenamiento',
    'Ratio 2:1:1 de BCAA (leucina:isoleucina:valina)',
    'Apto para usar durante el entrenamiento'
  ],
  modo_uso    = 'Disolver 1 scoop (5 g) en 400 ml de agua. Consumir antes, durante o después del entrenamiento.',
  ingredientes = 'L-Leucina, L-Isoleucina, L-Valina, ácido cítrico, sucralosa, colorante natural.',
  sabores     = ARRAY['Sandía', 'Mango', 'Neutro']
WHERE
  categoria_id IN (SELECT id FROM categorias WHERE slug = 'aminoacidos')
  AND activo = true;

-- QUEMADORES
UPDATE productos
SET
  peso_neto   = '60 cápsulas',
  beneficios  = ARRAY[
    'Acelera el metabolismo y la quema de grasa',
    'Efecto termogénico natural',
    'Preserva la masa muscular en déficit calórico',
    'Con L-Carnitina y extracto de té verde'
  ],
  modo_uso    = 'Tomar 1 cápsula con el desayuno y 1 cápsula al mediodía. No consumir después de las 17 hs. No exceder 2 cápsulas diarias.',
  ingredientes = 'L-Carnitina tartrato, extracto de té verde (50% EGCG), cafeína anhidra, pimienta negra (Bioperine®).',
  sabores     = NULL
WHERE
  categoria_id IN (SELECT id FROM categorias WHERE slug = 'quemadores')
  AND activo = true;

-- COLÁGENO
UPDATE productos
SET
  peso_neto   = '300 g (30 servicios)',
  beneficios  = ARRAY[
    'Mejora la salud de articulaciones y tendones',
    'Favorece la elasticidad y firmeza de la piel',
    'Con vitamina C para máxima absorción',
    'Colágeno hidrolizado de alta biodisponibilidad'
  ],
  modo_uso    = 'Disolver 1 scoop (10 g) en 200 ml de jugo o agua tibia. Consumir preferentemente en ayunas o antes de dormir.',
  ingredientes = 'Colágeno hidrolizado bovino, vitamina C (ácido ascórbico), maltodextrina, saborizante natural.',
  sabores     = ARRAY['Naranja', 'Limón', 'Neutro']
WHERE
  categoria_id IN (SELECT id FROM categorias WHERE slug = 'colageno')
  AND activo = true;

-- COMBOS (info genérica)
UPDATE productos
SET
  beneficios  = ARRAY[
    'Combinación ideal para máximos resultados',
    'Ahorro respecto a comprar por separado',
    'Stack completo para tu objetivo'
  ],
  modo_uso    = 'Seguir las instrucciones de uso de cada producto incluido en el combo.'
WHERE
  categoria_id IN (SELECT id FROM categorias WHERE slug = 'combos')
  AND activo = true;

-- ============================================================
-- 5. Insertar variantes de ejemplo para proteínas
--    (reemplazá los UUIDs con IDs reales de tus productos)
-- ============================================================
-- Ejemplo: INSERT INTO producto_variantes (producto_id, sabor, stock, precio_especial)
-- SELECT id, 'Chocolate', 25, NULL FROM productos WHERE nombre ILIKE '%whey%' LIMIT 1;
--
-- INSERT INTO producto_variantes (producto_id, sabor, stock, precio_especial)
-- SELECT id, 'Vainilla', 12, NULL FROM productos WHERE nombre ILIKE '%whey%' LIMIT 1;
--
-- INSERT INTO producto_variantes (producto_id, sabor, stock, precio_especial)
-- SELECT id, 'Frutilla', 0, NULL FROM productos WHERE nombre ILIKE '%whey%' LIMIT 1;

-- ============================================================
-- Verificación final
-- ============================================================
SELECT nombre, peso_neto, beneficios, modo_uso IS NOT NULL as tiene_modo_uso
FROM productos
WHERE activo = true
ORDER BY nombre;
