/* ==========================================================================
   TECHNOMECH – CONTACT FORM
   ========================================================================== */
(function () {
  "use strict";

  /* The inbox that receives the messages */
  var RECEIVER_EMAIL = "info@faizanahmad.in";

  var ENDPOINT = "https://formsubmit.co/ajax/" + RECEIVER_EMAIL;

  var form = document.getElementById("contactForm");
  if (!form) return;

  var btn = document.getElementById("sendBtn");
  var status = document.getElementById("formStatus");

  var rules = {
    name: function (v) {
      return v.trim().length >= 2 ? "" : "Please enter your name.";
    },
    email: function (v) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Please enter a valid email address.";
    },
    subject: function (v) {
      return v.trim().length >= 3 ? "" : "Please add a subject.";
    },
    phone: function (v) {
      /* optional, but must look like a phone number when filled in */
      return v.trim() === "" || /^[+()\d\s-]{7,20}$/.test(v.trim()) ? "" : "Please enter a valid phone number.";
    },
    message: function (v) {
      return v.trim().length >= 10 ? "" : "Your message should be at least 10 characters.";
    }
  };

  function validate(input) {
    var field = input.closest(".field");
    var error = document.getElementById(input.id + "-error");
    var msg = rules[input.name] ? rules[input.name](input.value) : "";

    field.classList.toggle("has-error", !!msg);
    if (error) error.textContent = msg;
    input.setAttribute("aria-invalid", msg ? "true" : "false");
    if (error) input.setAttribute("aria-describedby", error.id);
    return !msg;
  }

  var inputs = Array.prototype.slice.call(
    form.querySelectorAll("input[name='name'], input[name='email'], input[name='subject'], input[name='phone'], textarea")
  );

  inputs.forEach(function (input) {
    input.addEventListener("blur", function () {
      if (input.value !== "" || input.required) validate(input);
    });
    input.addEventListener("input", function () {
      if (input.closest(".field").classList.contains("has-error")) validate(input);
    });
  });

  function setStatus(text, type) {
    status.textContent = text;
    status.className = "form-status" + (type ? " is-" + type : "");
  }

  function wait(ms) {
    return new Promise(function (resolve) {
      window.setTimeout(resolve, ms);
    });
  }

  function send() {
    var payload = {
      name: form.elements.name.value.trim(),
      email: form.elements.email.value.trim(),
      phone: form.elements.phone.value.trim() || "Not provided",
      subject: form.elements.subject.value.trim(),
      message: form.elements.message.value.trim(),
      _subject: "Website enquiry: " + form.elements.subject.value.trim(),
      _replyto: form.elements.email.value.trim(),
      _template: "table",
      _captcha: "false",
      _honey: form.elements._honey ? form.elements._honey.value : ""
    };

    return fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload)
    })
      .then(function (res) {
        return res.json().catch(function () {
          return {};
        }).then(function (data) {
          if (!res.ok || data.success === "false" || data.success === false) {
            throw new Error(data.message || "Request failed");
          }
          return data;
        });
      });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    setStatus("", "");

    var firstInvalid = null;
    inputs.forEach(function (input) {
      if (!validate(input) && !firstInvalid) firstInvalid = input;
    });

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    /* bots fill the hidden field: pretend success and stop */
    if (form.elements._honey && form.elements._honey.value) return;

    btn.classList.add("is-sending");
    btn.disabled = true;

    /* keep the spinner visible for at least a moment so the animation reads well */
    Promise.all([send(), wait(900)])
      .then(function () {
        btn.classList.remove("is-sending");
        btn.classList.add("is-sent");
        setStatus("Thank you! Your message has been sent. We will contact you shortly.", "success");
        form.reset();
        inputs.forEach(function (i) {
          i.removeAttribute("aria-invalid");
        });

        return wait(3200);
      })
      .then(function () {
        btn.classList.remove("is-sent");
        btn.disabled = false;
      })
      .catch(function () {
        btn.classList.remove("is-sending");
        btn.disabled = false;
        setStatus("Sorry, your message could not be sent. Please try again or email " + RECEIVER_EMAIL + ".", "error");
      });
  });
})();