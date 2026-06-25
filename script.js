document.documentElement.classList.add("js");

const navLinks = Array.from(document.querySelectorAll(".site-nav a"));
const sections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

const revealItems = document.querySelectorAll(".reveal");
const yearTarget = document.querySelector("[data-year]");
const form = document.querySelector("[data-contact-form]");
const formStatus = document.querySelector("[data-form-status]");

if (yearTarget) {
  yearTarget.textContent = new Date().getFullYear();
}

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.18 }
  );

  revealItems.forEach((item) => revealObserver.observe(item));

  const activeSectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        navLinks.forEach((link) => {
          const isCurrent = link.getAttribute("href") === `#${entry.target.id}`;
          link.classList.toggle("is-active", isCurrent);
          if (isCurrent) {
            link.setAttribute("aria-current", "true");
          } else {
            link.removeAttribute("aria-current");
          }
        });
      });
    },
    { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
  );

  sections.forEach((section) => activeSectionObserver.observe(section));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

const validators = {
  name(value) {
    return value.trim().length >= 2 ? "" : "Indiquez votre nom.";
  },
  email(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? "" : "Indiquez un email valide.";
  },
  offer(value) {
    return value ? "" : "Choisissez un format.";
  },
  message(value) {
    return value.trim().length >= 12 ? "" : "Ajoutez quelques détails à votre demande.";
  },
  consent(value, field) {
    return field.checked ? "" : "Votre accord est nécessaire pour être recontacté.";
  },
};

function setFieldError(field, message) {
  const error = document.getElementById(`${field.name}-error`);
  field.setAttribute("aria-invalid", message ? "true" : "false");

  if (error) {
    error.textContent = message;
    if (message) {
      field.setAttribute("aria-describedby", error.id);
    } else {
      field.removeAttribute("aria-describedby");
    }
  }
}

function validateField(field) {
  const validator = validators[field.name];
  if (!validator) {
    return true;
  }

  const message = validator(field.value, field);
  setFieldError(field, message);
  return !message;
}

if (form) {
  const fields = Array.from(form.elements).filter((field) => validators[field.name]);

  fields.forEach((field) => {
    field.addEventListener("blur", () => validateField(field));
    field.addEventListener("input", () => {
      if (field.getAttribute("aria-invalid") === "true") {
        validateField(field);
      }
      if (formStatus) {
        formStatus.textContent = "";
      }
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const isValid = fields.map(validateField).every(Boolean);
    if (!isValid) {
      const firstInvalid = fields.find((field) => field.getAttribute("aria-invalid") === "true");
      firstInvalid?.focus();
      if (formStatus) {
        formStatus.textContent = "Merci de corriger les champs signalés.";
      }
      return;
    }

    form.reset();
    fields.forEach((field) => setFieldError(field, ""));
    if (formStatus) {
      formStatus.textContent =
        "Demande prête à être envoyée. Sur un vrai site, elle partirait vers le domaine.";
    }
  });
}
