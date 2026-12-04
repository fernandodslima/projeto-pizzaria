
// ========================================
// 1. NAVBAR FIXA AO ROLAR A PÁGINA
// ========================================

window.addEventListener("scroll", function () {
  const navbar = document.querySelector(".navbar");

  if (!navbar) return;

  if (window.scrollY > 50) {
    navbar.style.backgroundColor = "rgba(0, 0, 0, 0.85)";
    navbar.style.position = "fixed";
    navbar.style.top = "0";
    navbar.style.left = "0";
    navbar.style.width = "100%";
    navbar.style.transition = "all 0.3s ease";
  } else {
    navbar.style.backgroundColor = "transparent";
    navbar.style.position = "relative";
    navbar.style.top = "";
    navbar.style.left = "";
    navbar.style.width = "";
  }
});


// ========================================
// 2. SLIDER INFINITO DE PIZZAS
// ========================================

document.addEventListener("DOMContentLoaded", function () {
  const track = document.getElementById("pizzaTrack");

  const sliderWrapper = document.querySelector(
    ".pizza-slider-wrapper"
  );

  if (!track || !sliderWrapper) return;

  const originalGroup = track.querySelector(
    ".pizza-slider-group"
  );

  if (!originalGroup) {
    console.error(
      "Slider: não foi encontrado o grupo .pizza-slider-group."
    );
    return;
  }

  if (track.dataset.initialized === "true") return;

  track.dataset.initialized = "true";

  const clonedGroup = originalGroup.cloneNode(true);

  clonedGroup.setAttribute("aria-hidden", "true");
  clonedGroup.dataset.clone = "true";

  clonedGroup
    .querySelectorAll("a, button, input, select, textarea")
    .forEach(function (element) {
      element.setAttribute("tabindex", "-1");
    });

  track.appendChild(clonedGroup);

  sliderWrapper.addEventListener("mouseenter", function () {
    track.style.animationPlayState = "paused";
  });

  sliderWrapper.addEventListener("mouseleave", function () {
    track.style.animationPlayState = "running";
  });

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  function updateMotionPreference() {
    if (reducedMotion.matches) {
      track.style.animationPlayState = "paused";
    } else {
      track.style.animationPlayState = "";
    }
  }

  updateMotionPreference();

  reducedMotion.addEventListener(
    "change",
    updateMotionPreference
  );
});


// ========================================
// 3. FORMULÁRIO DE PEDIDOS
// ========================================

document.addEventListener("DOMContentLoaded", function () {
  const orderForm = document.getElementById("orderForm");
  if (!orderForm) return;

  const result = document.getElementById("orderResult");

  const pizzaCheckboxes = orderForm.querySelectorAll(
    '.order-item input[type="checkbox"]'
  );

  const deliveryOptions = orderForm.querySelectorAll(
    'input[name="recebimento"]'
  );

  const addressField = orderForm.querySelector(".order-address-field");
  const addressInput = orderForm.querySelector('input[name="endereco"]');

  // Habilita a quantidade somente quando a pizza é selecionada.
  pizzaCheckboxes.forEach(function (checkbox) {
    checkbox.addEventListener("change", function () {
      const quantityInput = checkbox
        .closest(".order-item")
        .querySelector('input[name="quantidade"]');

      quantityInput.disabled = !checkbox.checked;

      if (checkbox.checked && Number(quantityInput.value) < 1) {
        quantityInput.value = 1;
      }
    });
  });

  // Exibe o endereço somente para pedidos com entrega.
  function updateAddressRequirement() {
    const selectedOption = orderForm.querySelector(
      'input[name="recebimento"]:checked'
    );

    const isDelivery = selectedOption &&
      selectedOption.value === "Entrega";

    addressField.hidden = !isDelivery;
    addressInput.required = Boolean(isDelivery);
  }

  deliveryOptions.forEach(function (option) {
    option.addEventListener("change", updateAddressRequirement);
  });

  updateAddressRequirement();

  // Processa o pedido.
  orderForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const selectedPizzas = Array.from(pizzaCheckboxes)
      .filter(function (checkbox) {
        return checkbox.checked;
      })
      .map(function (checkbox) {
        const quantity = checkbox
          .closest(".order-item")
          .querySelector('input[name="quantidade"]').value;

        return {
          name: checkbox.value,
          quantity: Math.max(1, Number(quantity) || 1)
        };
      });

    if (selectedPizzas.length === 0) {
      result.hidden = false;
      result.innerHTML =
        "<strong>Selecione pelo menos uma pizza para continuar.</strong>";
      return;
    }

    const formData = new FormData(orderForm);

    const name = formData.get("nome");
    const phone = formData.get("telefone");
    const receiving = formData.get("recebimento");
    const address = formData.get("endereco");
    const notes = formData.get("observacoes");

    const orderList = selectedPizzas
      .map(function (pizza) {
        return `<li>${pizza.quantity}x ${pizza.name}</li>`;
      })
      .join("");

    result.innerHTML = `
      <h4><i class="fas fa-clipboard-check"></i> Confira seu pedido</h4>

      <p><strong>Cliente:</strong> ${escapeOrderText(name)}</p>

      <p><strong>Telefone:</strong> ${escapeOrderText(phone)}</p>

      <p><strong>Recebimento:</strong> ${escapeOrderText(receiving)}</p>

      ${receiving === "Entrega"
        ? `<p><strong>Endereço:</strong> ${escapeOrderText(address)}</p>`
        : ""}

      <p><strong>Itens:</strong></p>

      <ul>${orderList}</ul>

      ${notes
        ? `<p><strong>Observações:</strong> ${escapeOrderText(notes)}</p>`
        : ""}

      <p>
        <strong>Próximo passo:</strong>
        entre em contato com a pizzaria para confirmar valores,
        prazo e disponibilidade.
      </p>
    `;

    result.hidden = false;

    result.scrollIntoView({
      behavior: "smooth",
      block: "nearest"
    });
  });

  function escapeOrderText(value) {
    return String(value || "").replace(/[&<>"']/g, function (character) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      }[character];
    });
  }
});


// ========================================
// 4. FORMULÁRIO DE RESERVA DE MESA
// ========================================

document.addEventListener("DOMContentLoaded", function () {
  const reservationForm = document.getElementById("reservationForm");

  if (!reservationForm) return;

  const dateInput = document.getElementById("reservaData");

  // Impede a seleção de datas anteriores ao dia atual.
  const today = new Date();

  const localToday = new Date(
    today.getTime() - today.getTimezoneOffset() * 60000
  ).toISOString().split("T")[0];

  dateInput.min = localToday;

  const result = document.getElementById("reservationResult");

  // Processa a solicitação de reserva.
  reservationForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const data = new FormData(reservationForm);

    const nome = data.get("reservaNome");
    const telefone = data.get("reservaTelefone");
    const dataReserva = data.get("reservaData");
    const horario = data.get("reservaHora");
    const pessoas = data.get("reservaPessoas");
    const observacoes = data.get("reservaObservacoes");

    const dataFormatada = new Date(
      dataReserva + "T12:00:00"
    ).toLocaleDateString("pt-BR");

    result.innerHTML = `
      <strong>
        <i class="fas fa-clipboard-check"></i>
        Solicitação de reserva preenchida!
      </strong>

      <p><strong>Nome:</strong> ${escapeReservationText(nome)}</p>

      <p><strong>Telefone:</strong> ${escapeReservationText(telefone)}</p>

      <p>
        <strong>Data e horário:</strong>
        ${dataFormatada} às ${escapeReservationText(horario)}
      </p>

      <p><strong>Pessoas:</strong> ${escapeReservationText(pessoas)}</p>

      ${observacoes
        ? `<p><strong>Observações:</strong> ${escapeReservationText(observacoes)}</p>`
        : ""}

      <p>
        Entre em contato com a Fernandito para confirmar
        a disponibilidade da mesa.
      </p>
    `;

    result.hidden = false;

    result.scrollIntoView({
      behavior: "smooth",
      block: "nearest"
    });
  });

  function escapeReservationText(value) {
    return String(value || "").replace(/[&<>"']/g, function (character) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      }[character];
    });
  }
});
