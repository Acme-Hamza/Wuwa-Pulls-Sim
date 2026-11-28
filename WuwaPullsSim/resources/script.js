// ==========================================
// GLOBAL VARIABLES
// ==========================================

let pulls = 0;
let availablePulls = 0;

// Independent pity counters
let pity = 0;
let FourStarPity = 0;

// Gacha rates (out of 1000)
const FiveStarBaseRate = 8;  // 0.8%
const FourStarBaseRate = 60; // 6%
const featuredRate = 500;    // 50% featured chance

// Hard pity limits
const FiveStarHardPity = 80;
const FourStarHardPity = 10;

// Featured guarantee
let guaranteedFeatured = false;

// Statistics
let total4StarPulls = 0;
let total5StarPulls = 0;
let featured4StarPulls = 0;
let featured5StarPulls = 0;

// Results from the most recent pull batch
let results = [];
let featuredResults = [];


// ==========================================
// RANDOM NUMBER GENERATOR
// ==========================================

function generateRandom() {
    return Math.floor(Math.random() * 1000);
}


// ==========================================
// SET AVAILABLE PULLS
// ==========================================

function setPulls() {
    const userPulls = Number(document.getElementById("availablePulls").value);

    if (!Number.isInteger(userPulls) || userPulls < 0) {
        alert("Please enter a valid number of pulls!");
        return;
    }

    availablePulls = userPulls;
    updateTracker();
}


// ==========================================
// SET 5-STAR PITY
// ==========================================

function setPity() {
    const input = document.getElementById("pityInput");
    const userPity = Number(input.value);

    if (
        input.value.trim() === "" ||
        !Number.isInteger(userPity) ||
        userPity < 0 ||
        userPity >= FiveStarHardPity
    ) {
        alert("Please enter a pity value between 0 and 79!");
        return;
    }

    pity = userPity;
    alert(`5-Star pity set to ${pity}.`);
    updatePityDisplay();
}


// ==========================================
// UPDATE TRACKER
// ==========================================

function updateTracker() {
    document.getElementById("pullsMade").innerText = pulls;
    document.getElementById("pullsLeft").innerText = availablePulls;
    document.getElementById("total-4-star").innerText = total4StarPulls;
    document.getElementById("total-5-star").innerText = total5StarPulls;
    document.getElementById("featured-4-star").innerText = featured4StarPulls;
    document.getElementById("featured-5-star").innerText = featured5StarPulls;
}


// ==========================================
// UPDATE LIVE PITY COUNTERS
// ==========================================

function updatePityDisplay() {
    const fiveStarPercent = (pity / FiveStarHardPity) * 100;
    const fourStarPercent = (FourStarPity / FourStarHardPity) * 100;

    document.getElementById("fiveStarPityText").innerText =
        `${pity} / ${FiveStarHardPity}`;
    document.getElementById("fourStarPityText").innerText =
        `${FourStarPity} / ${FourStarHardPity}`;

    document.getElementById("fiveStarPityFill").style.width =
        `${fiveStarPercent}%`;
    document.getElementById("fourStarPityFill").style.width =
        `${fourStarPercent}%`;

    document.getElementById("fiveStarPityBar").setAttribute("aria-valuenow", pity);
    document.getElementById("fourStarPityBar").setAttribute("aria-valuenow", FourStarPity);
}


// ==========================================
// FORMAT PULL RESULTS WITH CSS CLASSES
// ==========================================

function formatPullResult(result) {
    switch (result) {
        case "5 Star Featured":
            return '<span class="pull-result five-star">5★ Featured</span>';
        case "5 Star Non-Featured":
            return '<span class="pull-result five-star">5★ Non-Featured</span>';
        case "4 Star Featured":
            return '<span class="pull-result four-star">4★ Featured</span>';
        case "4 Star Non-Featured":
            return '<span class="pull-result four-star">4★ Non-Featured</span>';
        default:
            return '<span class="pull-result three-star">3★ Weapon</span>';
    }
}


// ==========================================
// UPDATE RESULTS DISPLAY
// ==========================================

function updateResultsDisplay() {
    document.getElementById("results").innerHTML =
        results.length
            ? results.map(formatPullResult).join("")
            : "Your results will appear here!";

    document.getElementById("featuredResults").innerHTML =
        featuredResults.length
            ? featuredResults.map(formatPullResult).join("")
            : "No 5 star featured characters yet.";
}


// ==========================================
// CALCULATE 5-STAR RATE
// ==========================================

function calculateFiveStarRate() {
    let rate = FiveStarBaseRate;

    // Soft pity begins after 65 pulls
    if (pity > 65) {
        rate += (pity - 65) * 66.14;
    }

    return Math.min(rate, 1000);
}


// ==========================================
// MAKE PULLS
// ==========================================

function makePull(count) {
    if (availablePulls < count) {
        alert("Not enough pulls left!");
        return;
    }

    // Clear results from the previous batch
    results = [];
    featuredResults = [];

    for (let i = 0; i < count; i++) {
        pulls++;
        availablePulls--;

        pity++;
        FourStarPity++;

        // Calculate rates for this pull
        const currentFiveStarRate = calculateFiveStarRate();
        const roll = generateRandom();

        // 5-STAR PULL
        if (
            roll < currentFiveStarRate ||
            pity >= FiveStarHardPity
        ) {
            pity = 0;

            // A 5-star also satisfies the 4-star-or-higher guarantee.
            FourStarPity = 0;
            total5StarPulls++;

            const isFeatured =
                guaranteedFeatured ||
                generateRandom() < featuredRate;

            if (isFeatured) {
                featured5StarPulls++;
                featuredResults.push("5 Star Featured");
                results.push("5 Star Featured");
                guaranteedFeatured = false;
            } else {
                results.push("5 Star Non-Featured");
                guaranteedFeatured = true;
            }

            continue;
        }

        // 4-STAR PULL
        // This starts after the 5-star probability range, so the
        // 4-star and 5-star probabilities do not overlap.
        const fourStarThreshold =
            currentFiveStarRate + FourStarBaseRate;

        if (
            FourStarPity >= FourStarHardPity ||
            roll < fourStarThreshold
        ) {
            FourStarPity = 0;
            total4StarPulls++;

            const isFeatured4Star =
                generateRandom() < featuredRate;

            if (isFeatured4Star) {
                featured4StarPulls++;
                results.push("4 Star Featured");
            } else {
                results.push("4 Star Non-Featured");
            }

            continue;
        }

        // 3-STAR PULL
        results.push("3 Star Weapon");
    }

    updateTracker();
    updatePityDisplay();
    updateResultsDisplay();
}

// Initialize the pity counters on page load.
updatePityDisplay();
