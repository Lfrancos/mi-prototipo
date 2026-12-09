"use client"

// Si la base de datos no responde al leer las tablas (se leen en el layout), se ve esto
// en vez de la pantalla técnica de Next.js. Lleva <html> y <body> porque reemplaza al layout.

import "./globals.css"

export default function ErrorGeneral({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="es">
      <body>
        <div style={{ maxWidth: 560, margin: "0 auto", padding: "40px 16px", fontFamily: "Arial, sans-serif" }}>
          <p style={{ fontSize: 18, fontWeight: 600 }}>No se pudieron leer los datos.</p>
          <p style={{ color: "#555" }}>La base de datos no respondió. Intenta de nuevo en un momento.</p>
          <button
            type="button"
            onClick={() => reset()}
            style={{ marginTop: 12, padding: "6px 12px", borderRadius: 4, background: "#141413", color: "#fff" }}
          >
            Intentar de nuevo
          </button>
        </div>
      </body>
    </html>
  )
}
