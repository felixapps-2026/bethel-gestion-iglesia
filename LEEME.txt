BETHEL · ADMINISTRACIÓN DE LA IGLESIA 2.4
Iglesia Evangélica Centroamericana Bethel
San Miguel Acatán, Huehuetenango
Felix Apps

ACCESO
El sitio usa Firebase Authentication y Cloud Firestore.
Cada usuario necesita un correo autorizado, su contraseña propia y verificar el correo.
Primero el administrador crea su cuenta con el correo previamente autorizado.
Después puede autorizar los demás correos desde Usuarios y permisos.
No se comparten contraseñas. El presidente consulta todos los registros e informes de la iglesia sin editar; los pastores
registran sus actividades y consultan su propio informe; tesorería trabaja en las
cajas y recibos; secretaría trabaja en correspondencia. El administrador accede a todo.

DATOS DE LA VERSIÓN ANTERIOR
Los registros anteriores siguen en el almacenamiento local del dispositivo.
Desde Configuración, el administrador puede descargar la copia local anterior.
Si la nube no tiene registros, puede importar esa copia previa a la nube privada
con confirmación explícita. El padrón se integra desde la cuenta administrativa y se conserva en la nube privada.
Para respaldos de otro dispositivo, descarga el JSON en aquel dispositivo y restaura
desde Configuración. Haz respaldos antes de reemplazar datos. Guárdalos en privado.

INFORMES PASTORALES
Cada actividad contiene fecha real, período de informe (año y mes), pastor,
tipo de actividad, lugar, personas y notas. El informe se agrupa por período,
aunque la actividad ocurra algunos días del siguiente mes.
Filtra por pastor y período; exporta a Word, Excel o imprime y guarda como PDF.
Registros previos sin identidad pastoral se marcan como sin asignar.
El padrón privado está disponible en todos los dispositivos con cuenta pastoral autorizada. Al registrar una visita, busca por nombre o apellido y elige un hermano para vincular su lugar. Las predicaciones permiten elegir Iglesia Bethel u otra congregación y se cuentan por lugar en los informes.

TESORERÍA
Dos cajas independientes, diezmos y ofrendas. Recibos vigentes alimentan la caja
de su concepto; los anulados quedan en el historial y no cuentan en los saldos.
Registra egresos, ingresos adicionales, saldo inicial, cierre y saldo contado.
El saldo se arrastra al mes siguiente; los meses cerrados no se editan desde la interfaz.
Otros aportes tienen sus propios recibos y no se incluyen en las dos cajas.
Recibos internos, no comprobantes tributarios. Puedes imprimir original y copia.

SECRETARÍA CORRESPONSAL
Cartas entrantes y salientes, borradores, archivo e historial, con numeración.
Plantilla editable de invitación pastoral/obrero con fechas sugeridas de dos años.
Otras plantillas para invitaciones, comunicaciones y solicitudes.
Exportar Word editable (texto), o imprimir/guardar PDF con el membrete.

LÍMITES Y RESPALDOS
Firebase Spark, región nam5 (Estados Unidos). Sin facturación activada.
La app requiere conexión para entrar y guardar datos compartidos.
Cada módulo admite hasta unos 760 KB de datos; ante el aviso de límite,
exporta respaldo y solicita ampliación de almacenamiento antes de seguir.
Las reglas están en firebase/firestore.rules. No cambiar a modo de prueba.
La única cuenta de administrador es la marcada primary: true en Firebase; no se pueden crear administradores desde la app. Eliminar un usuario revoca su acceso sin eliminar registros históricos.
No incluir el padrón ni respaldos, contraseñas ni claves de servicio en GitHub.
El proyecto debe mantener restringidos los permisos de su consola Firebase.
Realiza respaldos privados periódicos desde el administrador.

CONFIGURACIÓN DEL MINISTERIO
Las categorías se guardan en nube y pueden retirarse sin borrar las actividades históricas.
Santa Cena se muestra como Cena del Señor, incluidos los registros previos.
Desde Configuración o Usuarios, agrega hasta 100 identidades de pastores y obreros, luego autoriza su correo individual. Cada identidad cuenta con un módulo privado propio; el administrador y el presidente consultan todos; el presidente es de solo lectura.

El apartado Estadística queda reservado para el cargo Estadística. El administrador y presidente también pueden consultarlo.
Los usuarios por cargo se autorizan desde Usuarios y permisos. El nombre completo es editable y no modifica la identidad pastoral asociada.
Los datos guardados en Firebase permanecen al reinstalar o cambiar de dispositivo. Inicia sesión con la misma cuenta autorizada.


## Versión 2.5 — modelos de informes mensuales
En Informes pastorales, elige Estadísticas ministeriales, Informe de visitas o Actividades del mes. Cada documento utiliza un siervo y un mes informado. Elige carta/A4, vertical/horizontal, márgenes normal 2.54 cm, estrecho 1.27 cm, ancho 3.18 cm o personalizado; personaliza el tamaño, columnas, bordes, ancho y filas de los cuadros. Descarga Word con tablas editables o usa Exportar PDF y selecciona Guardar como PDF en la ventana de impresión. Los Word y PDF se generan en el dispositivo, sin enviar registros a otros servicios. Las visitas sin clasificación tienen un cuadro separado: edítalas en el Registro pastoral para especificar Bethel/congregaciones y miembros/enfermos. Configuración permite completar las categorías faltantes del modelo sin borrar las existentes. Los registros y permisos de Firebase se conservan.


## Versión 2.6 — formato mensual
Estadísticas ministeriales conserva su cuadro y emplea el encabezado del formulario original, con logo Bethel, mes/año, nombre y casillas Pastor/Obrero; la firma queda separada del cuadro. Actividades del mes incluye únicamente actividades complementarias, agrupadas por categoría y cantidad, sin tema, observaciones ni lugar. Las visitas pendientes de clasificar se conservan en el informe de visitas y no se incluyen como actividad complementaria hasta indicar su motivo. Se mantiene el formato personalizable, el informe de visitas y los permisos existentes.


## Versión 2.7 — recibos y nombre editable
El nombre completo se puede escribir directamente en la vista previa del formulario ministerial o en el control lateral. La preferencia se conserva por cuenta y pastor en el mismo navegador; la identidad del registro pastoral no cambia. El logo ministerial tiene la palabra BETHEL recta y pequeña; el logo original de recibos se mantiene. Los recibos usan No., Por, Lugar, Fecha (día/mes/año), Recibí de, La cantidad de, Por concepto de, Nombre y Firma. El contenido se registra sin datos de los ejemplos; los originales y copias se mantienen. El correlativo nuevo se calcula por tipo y año de la fecha del recibo, empieza en 01 si no existen recibos de ese tipo en el año, incluye los anulados y usa una referencia interna única con año. Los recibos históricos no se renumeran. Actualiza las aplicaciones de todos los tesoreros para usar esta numeración.

## Versión 2.8 — edición de recibos e informes
- Recibos: editar datos vigentes, limpiar campos del formulario y eliminar definitivamente el contenido previa confirmación. Se reserva únicamente su número de serie y año; las cajas cerradas están protegidas. No se renumeran los recibos.
- Fondo verde claro para diezmos, azul claro para ofrendas y dorado claro para otros aportes. Símbolo Q en el campo de importe y más espacio del mes.
- Informes pastorales: editar directamente textos y cuadros de la vista previa, agregar/quitar filas o actividades y restaurar contenido automático. Las ediciones son de la exportación Word/PDF; no alteran el registro pastoral. Los totales de visitas se recalculan.
- Se conserva la base de datos y los permisos de acceso existentes.


## Versión 2.9 — certificados eclesiásticos
- Cinco modelos: bautismo, matrimonio religioso, discipulado, membresía y reconocimiento de servicio. Nombre de la iglesia, logo original de CEGIC, textos bíblicos editables, nombres del pastor y presidente, y sello opcional en el centro entre las firmas.
- Vista previa, impresión/guardar PDF en carta horizontal y Word editable con logo y sello (Word usa un diseño simplificado, sin la fotografía de agua).
- El administrador y secretario corresponsal pueden crear, editar y archivar/restaurar certificados. El presidente los consulta. Los sellos y certificados se conservan en el módulo privado de secretaría, sin alterar los registros de actividades, recibos ni los permisos de Firebase.

Versión 3.0 — Certificados: cinco fondos ilustrados, cambio de imagen por modelo o certificado, fragmentos bíblicos RVR1960 sin comillas, sello sin texto visible y logo CEGIC ligeramente mayor. Los fondos personalizados se guardan de forma privada en el módulo de secretaría y se incluyen en Word y PDF. No cambia los permisos ni elimina los registros anteriores.

Versión 3.1 — Encabezado de certificados ligeramente mayor, referencias bíblicas sin sufijo de versión, fondos corregidos de membresía y discipulado, selector de papel Carta (predeterminado), A4, Oficio y Legal para vista previa, impresión/PDF y Word. Guardar desde el editor conserva el tamaño por certificado.

Versión 3.2 — Ocho temas de color, incluidos modo oscuro y verde original. La apariencia se conserva localmente en cada navegador/dispositivo y no cambia los documentos exportados. Firebase Authentication usa persistencia local predeterminada, con opción de desmarcar Mantener sesión iniciada para un equipo compartido. Al volver a abrir se verifica nuevamente la autorización en el servidor; los problemas temporales de conexión permiten reintentar sin guardar contraseñas ni mostrar datos privados sin autorización.

Versión 3.3 — Matrimonio utiliza «ante Dios y la iglesia». Membresía ofrece cuatro estilos: general (morado), varonil (azul marino), juvenil (verde esmeralda) y damas (rosa vino), con fondos, colores y selección en modelos, editor, vista previa y exportaciones Word/PDF. Los fondos personalizados se guardan por estilo y se conservan los certificados anteriores. Se añadieron siete temas de interfaz: turquesa, esmeralda, oliva, coral, terracota, índigo y chocolate (15 en total).

Versión 3.4 — Fondos de Membresía sin torre ni punta en el templo. 21 temas predeterminados y hasta 40 temas personalizados por dispositivo: elige colores del menú, botones y fondo; guarda, edita o elimina tus combinaciones. Ajuste automático del contraste. Sesión y datos eclesiásticos sin cambios.
