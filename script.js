const GUTSY_STATUS_URL = "https://broadcast.gutsyradio.org/api/nowplaying/gutsy_radio";
const GROOVY_SHOW_DJ_NAME = "Paul from CA";

async function updateShowStatus() {
    const statusLabel = document.getElementById("show-status-label");
    const statusMessage = document.getElementById("show-status-message");
    if (!statusLabel || !statusMessage) return;

    try {
        const response = await fetch(GUTSY_STATUS_URL, { cache: "no-store" });
        if (!response.ok) throw new Error("GUTSY status request failed");

        const station = await response.json();
        if (typeof station.live?.is_live !== "boolean") {
            throw new Error("GUTSY live status is missing");
        }

        const currentDJ = station.live.streamer_name?.trim().toLowerCase();
        const isGroovyShowLive =
            station.live.is_live &&
            currentDJ === GROOVY_SHOW_DJ_NAME.toLowerCase();

        if (isGroovyShowLive) {
            statusLabel.textContent = "🔴 Live";
            statusMessage.textContent = "Tune in live to The Groovy Record Show on GUTSY Radio!";
        } else {
            statusLabel.textContent = "Offline";
            statusMessage.textContent = "The Groovy Record Show is currently off the air.";
        }
    } catch (error) {
        statusLabel.textContent = "Unavailable";
        statusMessage.textContent = "The Groovy Record Show's live status could not be checked right now.";
    }
}

updateShowStatus();
window.setInterval(updateShowStatus, 60000);


function handleInputChange(){
    var inputText = document.getElementById('tlemail').value;
    var button = document.getElementById('myButton');

    // Check if the input has any text
    if (inputText.trim() !== '') {
        button.style.opacity = 1; // Set opacity to 100%
    } else {
        button.style.opacity = 0.5; // Set opacity to 50%
    }
}

function joinNewsletter(){
    var inputText = document.getElementById('tlemail').value;
    
    // check that input text is valid email
    if (inputText.trim() !== '' && validateEmail(inputText)) {
        alert('Thank you for joining our newsletter!');
    } else {
        alert('Please enter a valid email address');
    }
}

function validateEmail(email) {
    var re = /\S+@\S+\.\S+/;
    return re.test(email);
}





async function getGistTextContent(gistId){
    const data = await fetch("https://api.github.com/gists/" + gistId)
    return Object.values((await data.json()).files)[0].content
}

// var gist_id = "53e1780a5a68fe9281cfbbc9820d381f"
// (async () => console.log(await getGistTextContent("53e1780a5a68fe9281cfbbc9820d381f")))();



const SONG_REQUEST_ENDPOINT = "https://groovyrecordshow-song-requests.groovyrecordshow.workers.dev/song-request";

async function sendContact(ev) {
    ev.preventDefault();

    const form = ev.currentTarget;
    const submitButton = form.querySelector('button[type="submit"]');
    const runCount = parseInt(getCookie("runCount"), 10) || 0;
    const senderName = document.getElementById("nameInput").value.trim();
    const songRequest = document.getElementById("messageInput").value.trim();
    const honeypot = document.getElementById("website").value.trim();

    if (runCount >= 2) {
        alert("You have already sent two requests. Please try again later.");
        return;
    }

    if (!songRequest) {
        alert("Please enter a song request before submitting.");
        return;
    }

    if (SONG_REQUEST_ENDPOINT.includes("YOUR-WORKER-SUBDOMAIN")) {
        alert("Song requests are being set up. Please try again later.");
        return;
    }

    if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = "Sending…";
    }

    try {
        const response = await fetch(SONG_REQUEST_ENDPOINT, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: senderName, song: songRequest, website: honeypot })
        });

        if (!response.ok) {
            throw new Error("The request could not be delivered.");
        }

        alert("Song request sent successfully!");
        setCookie("runCount", runCount + 1, 10);
        document.getElementById("nameInput").value = "";
        document.getElementById("messageInput").value = "";
    } catch (error) {
        console.error("Song request could not be sent.");
        alert("Sorry, your request could not be sent. Please try again later.");
    } finally {
        if (submitButton) {
            submitButton.disabled = false;
            submitButton.textContent = "Submit";
        }
    }
}


// helper cookie storage functions to stop song request spam

  function getCookie(name) {
    const cookies = document.cookie.split(';');
    for (const cookie of cookies) {
      const [cookieName, cookieValue] = cookie.trim().split('=');
      if (cookieName === name) {
        return cookieValue;
      }
    }
    return null;
  }
  
  // Function to set a cookie with a given name, value, and expiration time in minutes
  function setCookie(name, value, minutes) {
    const expirationDate = new Date();
    expirationDate.setTime(expirationDate.getTime() + minutes * 60 * 1000);
    document.cookie = `${name}=${value};expires=${expirationDate.toUTCString()};path=/`;
  }

  document.addEventListener('DOMContentLoaded', function() {

  var iframe = document.getElementById('myIframe');
  if (iframe) {
    iframe.addEventListener('load', function() {
      iframe.classList.add('loaded');
    });
  }

  const newsletterContainer = document.querySelector(".kit-newsletter-form");
  if (newsletterContainer) {
    const setNewsletterGuarantee = () => {
      const guarantee = newsletterContainer.querySelector(".formkit-guarantee p");
      if (!guarantee) return false;

      guarantee.innerHTML = "And there is no way we will send you spam.<br>Credos wouldn't allow it.<br>Unsubscribe at any time.";
      return true;
    };

    if (!setNewsletterGuarantee()) {
      const newsletterObserver = new MutationObserver(() => {
        if (setNewsletterGuarantee()) newsletterObserver.disconnect();
      });
      newsletterObserver.observe(newsletterContainer, { childList: true, subtree: true });
    }
  }
  const floatingAstronaut = document.querySelector(".astronaut.astrv1");
  const songRequestHeading = [...document.querySelectorAll("h2")]
    .find((heading) => heading.textContent.trim().toLowerCase() === "song request");

  if (floatingAstronaut && songRequestHeading) {
    const updateAstronautFloatDistance = () => {
      const astronautRect = floatingAstronaut.getBoundingClientRect();
      const requestRect = songRequestHeading.getBoundingClientRect();
      const currentTransform = new DOMMatrixReadOnly(getComputedStyle(floatingAstronaut).transform);
      const astronautBaseTop = astronautRect.top - currentTransform.m42;
      const travelDistance = Math.max(
        0,
        requestRect.top - astronautBaseTop - astronautRect.height + 12
      );
      floatingAstronaut.style.setProperty("--astronaut-float-distance", `${travelDistance}px`);
    };

    requestAnimationFrame(updateAstronautFloatDistance);
    window.addEventListener("load", () => requestAnimationFrame(updateAstronautFloatDistance), { once: true });

    let lastScrollY = window.scrollY;
    window.addEventListener("scroll", () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY > lastScrollY && currentScrollY > 20) {
        floatingAstronaut.classList.add("astronaut-float-active");
      }
      lastScrollY = currentScrollY;
    }, { passive: true });
    window.addEventListener("resize", () => requestAnimationFrame(updateAstronautFloatDistance));

    if ("ResizeObserver" in window) {
      const pageLayoutObserver = new ResizeObserver(() => requestAnimationFrame(updateAstronautFloatDistance));
      pageLayoutObserver.observe(document.body);
    }
  }

});