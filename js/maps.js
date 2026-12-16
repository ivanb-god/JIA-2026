// BUSCADOR
const buscador = document.getElementById("buscarLocal");
buscador.addEventListener("input", function(){
    const texto = this.value.toLowerCase();
    document.querySelectorAll(".item-local").forEach(item => {
        const nombre = item.textContent.toLowerCase();
        item.style.display =
            nombre.includes(texto)
                ? ""
                : "none";
    });
});

