// ==========================================
// GLOBAL VARIABLES
// ==========================================

let pulls = 0;
let availablePulls = 0;

// Independent pity counters
let pity = 0;
let FourStarPity = 0;
let weaponPity = 0;
let FourStarWeaponPity = 0;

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

// Estimated Oscillated Corals
let estimatedCorals = 0;

// Resonator banner coral rewards
const ResonatorFourStarCorals = 5;
const ResonatorFiveStarCorals = 15;

// Weapon banner coral rewards
const WeaponFourStarCorals = 3;
const WeaponFiveStarCorals = 15;

// Results from the most recent pull batch
let results = [];
let featuredResults = [];

// default banner type is resonator convene
let bannerType = "character";

// ==========================================
// SWITCH BETWEEN BANNERS
// ==========================================

function switchBanner() {
    if (bannerType === "character") {
        bannerType = "weapon";
    } else {
        bannerType = "character";
    }
    
    const bannerArt = document.getElementById("featuredBannerArt");

    if (bannerType === "weapon") {
        bannerArt.src = "resources/WildfireMarkConvene.jpg";
        bannerArt.alt = "Wildfire Mark featured weapon banner";
    } else {
        bannerArt.src = "resources/anna-drip-marketing-2560x1440p.webp";
        bannerArt.alt = "Anna featured resonator banner";
    }

    const bannerTitle = document.getElementById("bannerTitle");
    const bannerSubtitle = document.getElementById("bannerSubtitle");

    if (bannerType === "weapon") {
        bannerTitle.innerText = "WEAPON CONVENE";
        bannerSubtitle.innerText = "LIMITED WEAPON EVENT";
    } else {
        bannerTitle.innerText = "RESONATOR CONVENE";
        bannerSubtitle.innerText = "LIMITED CHARACTER EVENT";
    }

    document.querySelector(".banner").classList.toggle(
    "weapon-banner",
    bannerType === "weapon"
    );

    updatePityDisplay();
}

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

   if (bannerType === "weapon") {
    weaponPity = userPity;
    alert(`Weapon pity set to ${weaponPity}.`);
} else {
    pity = userPity;
    alert(`5-Star pity set to ${pity}.`);
}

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
// UPDATE ESTIMATED CORALS
// ==========================================

function updateCoralDisplay() {
    document.getElementById("estimatedCorals").innerText =
        estimatedCorals;
}

// ==========================================
// UPDATE LIVE PITY COUNTERS
// ==========================================

function updatePityDisplay() {
    const currentPity =
        bannerType === "weapon" ? weaponPity : pity;

    const currentFourStarPity =
        bannerType === "weapon" ? FourStarWeaponPity : FourStarPity;

    const fiveStarPercent = (currentPity / FiveStarHardPity) * 100;
    const fourStarPercent = (currentFourStarPity / FourStarHardPity) * 100;

    document.getElementById("fiveStarPityText").innerText =
        `${currentPity} / ${FiveStarHardPity}`;

    document.getElementById("fourStarPityText").innerText =
        `${currentFourStarPity} / ${FourStarHardPity}`;

    document.getElementById("fiveStarPityFill").style.width =
        `${fiveStarPercent}%`;

    document.getElementById("fourStarPityFill").style.width =
        `${fourStarPercent}%`;

    document.getElementById("fiveStarPityBar").setAttribute(
        "aria-valuenow", currentPity
    );

    document.getElementById("fourStarPityBar").setAttribute(
        "aria-valuenow", currentFourStarPity
    );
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

function calculateFiveStarRate(currentPity) {
    let rate = FiveStarBaseRate;

    // Soft pity begins after 65 pulls
    if (currentPity > 65) {
        rate += (currentPity - 65) * 66.14;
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

        if (bannerType === "weapon") {
            weaponPity++;
            FourStarWeaponPity++;
        } else {
            pity++;
            FourStarPity++;
}

const currentPity =
    bannerType === "weapon" ? weaponPity : pity;

const currentFourStarPity =
    bannerType === "weapon" ? FourStarWeaponPity : FourStarPity;

        // Calculate rates for this pull
        const currentFiveStarRate = calculateFiveStarRate(currentPity);
        const roll = generateRandom();

        // 5-STAR PULL
       if (
    roll < currentFiveStarRate ||
    currentPity >= FiveStarHardPity
) {
    if (bannerType === "weapon") {
        weaponPity = 0;
        FourStarWeaponPity = 0;
    } else {
        pity = 0;
        FourStarPity = 0;
    }
            total5StarPulls++;
        
        // Award estimated corals based on the active banner
        if (bannerType === "weapon") {
            estimatedCorals += WeaponFiveStarCorals;
        } else {
            estimatedCorals += ResonatorFiveStarCorals;
        }

        
            const isFeatured =
                bannerType === "weapon" ||
                guaranteedFeatured ||
                generateRandom() < featuredRate;

            if (isFeatured) {
                featured5StarPulls++;
                featuredResults.push("5 Star Featured");
                results.push("5 Star Featured");

            if (bannerType === "character") {
                guaranteedFeatured = false;
             }
            } else {
                results.push("5 Star Non-Featured");

                if (bannerType === "character") {
                    guaranteedFeatured = true;
                }
            }

            continue;
        }

        // 4-STAR PULL
        // This starts after the 5-star probability range, so the
        // 4-star and 5-star probabilities do not overlap.
        const fourStarThreshold =
            currentFiveStarRate + FourStarBaseRate;

        if (
            currentFourStarPity >= FourStarHardPity ||
            roll < fourStarThreshold
            ) {
        if (bannerType === "weapon") {
            FourStarWeaponPity = 0;
        } else {
            FourStarPity = 0;
        }
            total4StarPulls++;

            // Award estimated corals based on the active banner
            if (bannerType === "weapon") {
                estimatedCorals += WeaponFourStarCorals;
            } else {
                estimatedCorals += ResonatorFourStarCorals;
            }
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
    updateCoralDisplay();
}

// Initialize the pity counters on page load.
updatePityDisplay();
updateCoralDisplay();