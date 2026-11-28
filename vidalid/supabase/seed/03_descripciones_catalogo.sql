-- =====================================================================
-- VIDALID · Descripciones de los productos del catálogo
--
-- Textos breves de uso tradicional para la tienda. Están redactados como
-- APOYO natural ("ayuda a", "tradicionalmente usado"), sin prometer curas.
--
-- IMPORTANTE: revisa cada texto con la información real de VIDALID (etiqueta,
-- registro sanitario). Las líneas marcadas con  -- REVISAR  son productos de
-- fórmula propia cuyo uso se dedujo solo por el nombre.
--
-- Se puede ejecutar varias veces. Reemplaza la descripción actual de cada código.
-- =====================================================================

update public.products p
set description = v.descripcion
from (values
  -- Tinturas
  ('T-01', 'Tintura de plantas tradicionalmente usada para apoyar la función del hígado y la vesícula, y ayudar a digerir comidas pesadas.'), -- REVISAR
  ('T-02', 'Ajo concentrado. Tradicionalmente usado para apoyar la circulación, la salud del corazón y las defensas del organismo.'),
  ('T-03', 'Aceite de hígado de bacalao, fuente natural de omega 3 y vitaminas A y D. Apoya las defensas, los huesos y la salud del corazón.'),
  ('T-04', 'Extracto líquido de ajo. Tradicionalmente usado para apoyar la circulación, la presión arterial y las defensas.'),
  ('T-05', 'Pasuchaca, planta andina tradicionalmente usada como apoyo para mantener niveles saludables de azúcar en la sangre.'),
  ('T-06', 'Valeriana, relajante natural. Ayuda a calmar el nerviosismo y a conciliar un sueño reparador.'),
  -- Polvos
  ('P-01', 'Achiote (urucú) en polvo, rico en antioxidantes. Tradicionalmente usado para apoyar la salud de la próstata y de la piel.'),
  ('P-02', 'Alcachofa en polvo. Apoya la digestión y la función del hígado y la vesícula, y ayuda a eliminar líquidos retenidos.'),
  ('P-03', 'Fórmula en polvo con colágeno para apoyar la salud de articulaciones, huesos y piel.'), -- REVISAR
  ('P-04', 'Chanca piedra en polvo. Tradicionalmente usada para apoyar la salud de los riñones y las vías urinarias.'),
  ('P-05', 'Citrato de magnesio. Apoya el funcionamiento de músculos y nervios, ayuda a reducir calambres y el cansancio, y favorece el descanso.'),
  ('P-06', 'Citrato de potasio. Ayuda al equilibrio de líquidos y a la función muscular; tradicionalmente usado como apoyo para la salud renal.'),
  ('P-07', 'Colágeno en polvo para apoyar la firmeza de la piel, el cabello, las uñas y las articulaciones. Presentación en bolsa.'),
  ('P-08', 'Colágeno en polvo con sabor a manzana. Apoya la piel, el cabello, las uñas y las articulaciones. Fácil de preparar en agua o jugo.'),
  ('P-09', 'Colágeno de la línea Vidalid. Apoya la elasticidad de la piel y la salud de articulaciones, huesos, cabello y uñas.'),
  ('P-10', 'Fórmula depurativa en polvo que apoya la limpieza natural del organismo y una buena digestión.'), -- REVISAR
  ('P-11', 'Fórmula de plantas para el bienestar femenino. Apoya el equilibrio durante el ciclo menstrual y la menopausia.'),
  ('P-12', 'Fibra con frutas. Ayuda a regular el tránsito intestinal y da sensación de saciedad.'),
  ('P-13', 'Fórmula en polvo para el estómago. Ayuda a aliviar la acidez y las molestias digestivas.'),
  ('P-14', 'Graviola (guanábana) en polvo, rica en antioxidantes. Tradicionalmente usada para fortalecer las defensas.'),
  ('P-15', 'Jabón con carbón activado para la limpieza profunda del rostro y la piel. Ayuda a controlar la grasa y los puntos negros. Uso externo.'),
  ('P-16', 'Maca con avena, alimento energético y nutritivo. Ideal para el desayuno; aporta energía y fibra.'),
  ('P-17', 'Maca con colágeno. Aporta energía y vitalidad, y apoya la salud de la piel y las articulaciones.'),
  ('P-18', 'Maca con moringa. Superalimento que aporta energía, vitaminas y minerales.'),
  ('P-19', 'Maca negra en polvo. Tradicionalmente usada para aumentar la energía, la vitalidad, el rendimiento físico y la memoria.'),
  ('P-20', 'Moringa en polvo, superalimento rico en vitaminas, minerales y antioxidantes. Apoya la nutrición diaria y las defensas.'),
  ('P-21', 'Fórmula de plantas relajantes. Ayuda a manejar el estrés y el nerviosismo, y favorece el descanso.'),
  ('P-22', 'Mezcla de 10 semillas con fibra, proteínas y grasas saludables. Ayuda al tránsito intestinal y da saciedad.'),
  ('P-23', 'Fórmula en polvo para los riñones. Tradicionalmente usada como apoyo para la salud renal y de las vías urinarias.'),
  ('P-24', 'Fórmula de plantas tradicionalmente usada como apoyo para el bienestar femenino. Consulte a su médico ante quistes diagnosticados.'), -- REVISAR
  ('P-25', 'Fórmula en polvo para el colon. Ayuda a regular el tránsito intestinal y a aliviar el estreñimiento ocasional.'),
  ('P-26', 'Fórmula natural de triple acción de uso tradicional. Consulte con nosotros su uso recomendado.'), -- REVISAR
  -- Cápsulas
  ('C-01', 'Ajo negro fermentado, rico en antioxidantes y sin olor fuerte. Apoya la salud del corazón, el colesterol y las defensas.'),
  ('C-02', 'Chanca piedra en cápsulas. Tradicionalmente usada para apoyar la salud de los riñones y las vías urinarias.'),
  ('C-03', 'Fórmula natural de apoyo para el control de peso y la sensación de hinchazón abdominal, junto con alimentación sana y ejercicio. Presentación x 12.'), -- REVISAR
  ('C-04', 'Citrato de potasio en cápsulas. Ayuda al equilibrio de líquidos y a la función muscular; apoyo para la salud renal.'),
  ('C-05', 'Citrato de magnesio en cápsulas. Apoya músculos y nervios, ayuda a reducir calambres y cansancio, y favorece el descanso.'),
  ('C-06', 'Copaiba (copaibo), aceite amazónico de uso tradicional como antiinflamatorio natural y para el bienestar del estómago.'),
  ('C-07', 'Cúrcuma con pimienta negra, que mejora su absorción. Antioxidante y antiinflamatorio natural; apoya la salud de las articulaciones.'),
  ('C-08', 'Hercampuri, planta andina tradicionalmente usada para apoyar la función del hígado, el control del colesterol y del peso.'),
  ('C-09', 'Maca negra en cápsulas. Tradicionalmente usada para aumentar la energía, la vitalidad y el rendimiento físico y mental.'),
  ('C-10', 'Moringa en cápsulas, rica en vitaminas, minerales y antioxidantes. Apoya la nutrición diaria y las defensas.'),
  ('C-11', 'Fórmula natural para el bienestar de la próstata. Ayuda a mantener un flujo urinario normal en el hombre.'),
  ('C-12', 'Fórmula natural para la salud de la próstata y el bienestar urinario masculino.'),
  ('C-13', 'Surtido de fórmulas naturales en cápsulas. Consulte con nosotros la variedad disponible.'), -- REVISAR
  ('C-14', 'Fórmula natural para el cuidado de la próstata y el bienestar urinario del hombre.'),
  ('C-15', 'Fórmula de plantas en cápsulas para el bienestar femenino. Apoya el equilibrio durante el ciclo y la menopausia.'),
  ('C-16', 'Fórmula de plantas que apoya la función y la depuración del hígado.'),
  ('C-17', 'Fórmula natural para la energía y la vitalidad masculina.'),
  ('C-18', 'Fórmula natural reforzada para el cuidado de la próstata y el flujo urinario normal.'),
  ('C-19', 'Fórmula de plantas relajantes. Ayuda a reducir el estrés y la ansiedad, y favorece un sueño tranquilo.'),
  ('C-20', 'Resveratrol, antioxidante natural de la uva. Apoya la salud del corazón y un envejecimiento saludable.'),
  -- Jarabes · Línea Verde Amazónico
  ('J-01', 'Jarabe de plantas de la línea Verde Amazónico. Apoyo natural para el bienestar de las articulaciones y las molestias articulares.'),
  ('J-02', 'Jarabe de plantas de la línea Verde Amazónico. Consulte con nosotros su uso recomendado.'), -- REVISAR
  ('J-03', 'Jarabe de plantas de la línea Verde Amazónico. Apoya la memoria, la concentración y el rendimiento mental.'),
  ('J-04', 'Jarabe de chanca piedra, línea Verde Amazónico. Tradicionalmente usado para apoyar la salud de riñones y vías urinarias.'),
  ('J-05', 'Clorofila líquida, línea Verde Amazónico. Depurativo natural que ayuda a la limpieza del organismo y al buen aliento.'),
  ('J-06', 'Jarabe de plantas de la línea Verde Amazónico. Ayuda a regular el tránsito intestinal y el bienestar del colon.'),
  ('J-07', 'Jarabe de plantas de la línea Verde Amazónico. Consulte con nosotros su uso recomendado.'), -- REVISAR
  ('J-08', 'Jarabe de plantas de la línea Verde Amazónico para el bienestar femenino durante el ciclo y la menopausia.'),
  ('J-09', 'Jarabe de plantas de la línea Verde Amazónico. Ayuda a aliviar la acidez y las molestias del estómago.'),
  ('J-10', 'Jarabe de plantas de la línea Verde Amazónico. Consulte con nosotros su uso recomendado.'), -- REVISAR
  ('J-11', 'Jarabe de plantas de la línea Verde Amazónico. Apoya la función y la depuración del hígado.'),
  ('J-12', 'Jarabe de plantas relajantes, línea Verde Amazónico. Ayuda a manejar el estrés y el nerviosismo, y favorece el descanso.'),
  ('J-13', 'Jarabe de plantas de la línea Verde Amazónico para el cuidado de la próstata y el bienestar urinario del hombre.'),
  ('J-14', 'Jarabe de plantas de la línea Verde Amazónico. Apoya la salud de los riñones y las vías urinarias.'),
  ('J-15', 'Jarabe de plantas de la línea Verde Amazónico tradicionalmente usado como apoyo ante cálculos renales y biliares.'),
  ('J-16', 'Jarabe de plantas de la línea Verde Amazónico de uso tradicional para el bienestar femenino. Consulte a su médico ante quistes diagnosticados.'), -- REVISAR
  ('J-17', 'Jarabe de plantas de la línea Verde Amazónico. Ayuda a eliminar el exceso de ácido úrico y apoya las vías urinarias.'),
  ('J-18', 'Jarabe de uña de gato, línea Verde Amazónico. Tradicionalmente usado para fortalecer las defensas y como antiinflamatorio natural.'),
  ('J-19', 'Jarabe de plantas de la línea Verde Amazónico. Ayuda a aliviar la tos, la flema y la irritación de garganta. Frasco de 250 ml.'),
  ('J-20', 'Versión para niños del jarabe Fito Tos, línea Verde Amazónico. Ayuda a aliviar la tos y la flema. Frasco de 250 ml.')
) as v(sku, descripcion)
where upper(trim(p.sku)) = v.sku;

-- Resumen: productos del catálogo con descripción
select count(*) filter (where description is not null and char_length(description) > 0) as con_descripcion,
       count(*) as total_catalogo
from public.products
where sku ~ '^[TPCJ]-\d{2}$';
