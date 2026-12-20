const GUTSY_REPLAY_URL = "https://groovyrecordshow-song-requests.groovyrecordshow.workers.dev/replay";

function formatOriginalAirDate(dateValue) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateValue || "");
    if (!match) throw new Error("Invalid original air date");

    const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
    return new Intl.DateTimeFormat("en-US", {
        timeZone: "UTC",
        month: "long",
        day: "numeric",
        year: "numeric"
    }).format(date);
}

function formatReplayDate(dateValue) {
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) throw new Error("Invalid replay date");

    return new Intl.DateTimeFormat("en-US", {
        timeZone: "America/Los_Angeles",
        month: "long",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        timeZoneName: "short"
    }).format(date);
}

async function updateUpcomingReplay() {
    const notice = document.getElementById("upcoming-replay");
    if (!notice) return;

    try {
        const response = await fetch(GUTSY_REPLAY_URL, { cache: "no-store" });
        if (!response.ok) throw new Error("Replay schedule is unavailable");

        const data = await response.json();
        const replay = data.replay;

        if (!replay || !Number.isInteger(Number(replay.showNumber))) {
            notice.hidden = true;
            return;
        }

        const scheduledAt = new Date(replay.scheduledAt);
        if (Number.isNaN(scheduledAt.getTime()) || scheduledAt <= new Date()) {
            notice.hidden = true;
            return;
        }

        document.getElementById("replay-show-title").textContent =
            `The Groovy Record Show #${Number(replay.showNumber)}`;
        document.getElementById("replay-original-air-date").textContent =
            formatOriginalAirDate(replay.originalAirDate);
        document.getElementById("replay-scheduled-date").textContent =
            formatReplayDate(replay.scheduledAt);
        notice.hidden = false;
    } catch (error) {
        // Keep the usual calendar date visible if replay data is unavailable.
        notice.hidden = true;
    }
}

updateUpcomingReplay();
window.setInterval(updateUpcomingReplay, 300000);
