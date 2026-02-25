// Carga inicial de datos
let inventario = JSON.parse(localStorage.getItem("inventario_compadres")) || [];

function renderizar() {
  const listado = document.getElementById("listado-general");
  listado.innerHTML = "";
  let inversionTotal = 0;
  let faltantes = 0;

  inventario.forEach((p, index) => {
    const ratio = p.stock / p.min;
    let claseEstado =
      ratio <= 1
        ? "status-danger"
        : ratio <= 1.3
          ? "status-warning"
          : "status-ok";
    if (p.stock <= p.min) faltantes++;
    inversionTotal += p.stock * p.costo;

    listado.innerHTML += `
            <div class="inv-card ${claseEstado}">
                <div class="info">
                    <strong>${p.nombre}</strong>
                    <small>${p.stock} ${p.unidad} | $${p.costo} p/u</small>
                </div>
                <div class="actions">
                    <button class="btn-step" onclick="ajustarStock(${index}, -1)">-</button>
                    <span class="stock-num">${p.stock}</span>
                    <button class="btn-step" onclick="ajustarStock(${index}, 1)">+</button>
                    <button class="btn-edit" onclick="prepararEdicion(${index})">✏️</button>
                    <button class="btn-delete" onclick="eliminarProducto(${index})">🗑️</button>
                </div>
                <div style="text-align:right; min-width:70px">
                    <strong style="color:var(--gold); display:block">$${(p.stock * p.costo).toLocaleString()}</strong>
                </div>
            </div>
        `;
  });

  document.getElementById("total-valor").innerText =
    `$${inversionTotal.toLocaleString()}`;
  document.getElementById("items-alerta").innerText = faltantes;
}

function agregarOEditarProducto() {
  const idEdit = document.getElementById("edit-id").value;
  const nuevoProd = {
    nombre: document.getElementById("form-nombre").value,
    costo: parseFloat(document.getElementById("form-costo").value) || 0,
    stock: parseFloat(document.getElementById("form-stock").value) || 0,
    min: parseFloat(document.getElementById("form-min").value) || 0,
    unidad: document.getElementById("form-unidad").value,
  };

  if (nuevoProd.nombre === "") return alert("Indica el nombre del insumo");

  if (idEdit === "") {
    inventario.push(nuevoProd);
  } else {
    inventario[idEdit] = nuevoProd;
    document.getElementById("edit-id").value = "";
    document.getElementById("btn-add").innerText = "GUARDAR PRODUCTO";
  }

  limpiarFormulario();
  renderizar();
}

function ajustarStock(index, cantidad) {
  inventario[index].stock = Math.max(0, inventario[index].stock + cantidad);
  renderizar();
}

function eliminarProducto(index) {
  if (confirm("¿Eliminar este insumo definitivamente?")) {
    inventario.splice(index, 1);
    renderizar();
  }
}

function prepararEdicion(index) {
  const p = inventario[index];
  document.getElementById("edit-id").value = index;
  document.getElementById("form-nombre").value = p.nombre;
  document.getElementById("form-costo").value = p.costo;
  document.getElementById("form-stock").value = p.stock;
  document.getElementById("form-min").value = p.min;
  document.getElementById("form-unidad").value = p.unidad;
  document.getElementById("btn-add").innerText = "ACTUALIZAR CAMBIOS";
  window.scrollTo(0, 0);
}

function generarListaCompras() {
  const cuerpo = document.getElementById("lista-compras-cuerpo");
  cuerpo.innerHTML = "";
  const faltantes = inventario.filter((p) => p.stock <= p.min);

  if (faltantes.length === 0) {
    cuerpo.innerHTML =
      "<p style='text-align:center'>🌟 ¡Stock completo! No hace falta comprar nada.</p>";
  } else {
    faltantes.forEach((p) => {
      const comprar = p.min * 1.5 - p.stock; // Sugiere un 50% extra del mínimo
      cuerpo.innerHTML += `
                <div class="purchase-item">
                    <span>${p.nombre}</span>
                    <strong>Surtir: ${comprar.toFixed(1)} ${p.unidad}</strong>
                </div>
            `;
    });
  }
  document.getElementById("modal-compras").style.display = "block";
}

function cerrarModal() {
  document.getElementById("modal-compras").style.display = "none";
}

function limpiarFormulario() {
  document.getElementById("form-nombre").value = "";
  document.getElementById("form-costo").value = "";
  document.getElementById("form-stock").value = "";
  document.getElementById("form-min").value = "";
}

function guardarEnMemoria() {
  localStorage.setItem("inventario_compadres", JSON.stringify(inventario));
  alert("💾 Inventario respaldado con éxito.");
}

function filtrarInventario() {
  const q = document.getElementById("busqueda").value.toLowerCase();
  const cards = document.querySelectorAll(".inv-card");
  cards.forEach((c) => {
    const txt = c.querySelector("strong").innerText.toLowerCase();
    c.style.display = txt.includes(q) ? "flex" : "none";
  });
}

renderizar();
