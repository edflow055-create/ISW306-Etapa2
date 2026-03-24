# ISW-306 · Proyecto Integrador — Etapa 2
## Dinamismo y Lógica en el Cliente

Aplicación web de gestión de contactos desarrollada como parte del Proyecto Integrador de la asignatura ISW-306.

---

## ¿Qué hace el proyecto?

Permite registrar, validar y almacenar contactos directamente en el navegador, sin necesidad de un servidor. El usuario puede:

- Agregar contactos con nombre, correo, teléfono, categoría y notas
- Ver validaciones en tiempo real al llenar el formulario
- Buscar contactos por nombre, correo o categoría
- Eliminar contactos individualmente o todos a la vez
- Los datos se conservan al cerrar el navegador gracias a LocalStorage

---

## Tecnologías utilizadas

- HTML5
- CSS3 (archivo externo `styles.css`)
- JavaScript del lado cliente (archivo externo `app.js`)
- Web Storage API (LocalStorage)

---

## Cómo abrir el proyecto

1. Descarga o clona este repositorio
2. Asegúrate de tener los 3 archivos en la misma carpeta:
   - `index.html`
   - `styles.css`
   - `app.js`
3. Abre `index.html` en cualquier navegador (Chrome, Firefox, Edge)

No requiere instalación ni servidor.

---

## Funcionalidades implementadas

| Requisito | Implementación |
|-----------|---------------|
| Validaciones en tiempo real | Nombre, correo (regex), teléfono, categoría obligatoria |
| Manipulación del DOM | `getElementById`, `querySelector`, `innerHTML`, `classList` |
| Persistencia de datos | LocalStorage con JSON |
| Eventos | `submit`, `click`, `blur`, `input`, `change` |

---

## Estructura del proyecto

```
ISW306-Etapa2/
├── index.html      # Estructura de la página
├── styles.css      # Estilos externos
├── app.js          # Lógica JavaScript externa
└── README.md       # Documentación
```

---

*ISW-306 · Proyecto Integrador · Etapa 2 de 4*
