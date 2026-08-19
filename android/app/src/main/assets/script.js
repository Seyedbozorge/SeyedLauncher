document.addEventListener("DOMContentLoaded", () => {

"use strict";


/* =====================================================
   SERVER CONFIGURATION
===================================================== */

const SERVER_IP =
    "142.132.203.47";

const SERVER_PORT =
    27936;

const SERVER_ADDRESS =
    `${SERVER_IP}:${SERVER_PORT}`;


/*
 * API عمومی Query سرور SA-MP
 *
 * اطلاعات:
 * Online
 * Players
 * MaxPlayers
 * Hostname
 * Gamemode
 * Language
 *
 * توجه:
 * پاسخ این API ممکن است چند دقیقه cache داشته باشد.
 */

const SERVER_API =
    `https://samp-api.tk/server/${SERVER_ADDRESS}`;


/* =====================================================
   LOADING
===================================================== */

const loading =
    document.getElementById(
        "loadingScreen"
    );

const video =
    document.getElementById(
        "loadingVideo"
    );


function closeLoading() {

    if (!loading)
        return;

    loading.style.opacity =
        "0";

    loading.style.visibility =
        "hidden";

    setTimeout(() => {

        if (loading.parentNode) {

            loading.remove();

        }

    }, 600);

}


if (video) {

    video.controls =
        false;

    video.muted =
        true;

    video.setAttribute(
        "playsinline",
        ""
    );

    video.setAttribute(
        "webkit-playsinline",
        ""
    );


    video.addEventListener(
        "ended",
        closeLoading
    );


    video.addEventListener(
        "error",
        () => {

            setTimeout(
                closeLoading,
                800
            );

        }
    );


    const startVideo =
        () => {

            video.play()
                .catch(() => {

                    setTimeout(
                        closeLoading,
                        1500
                    );

                });

        };


    if (video.readyState >= 2) {

        startVideo();

    } else {

        video.addEventListener(
            "canplay",
            startVideo,
            {
                once: true
            }
        );


        setTimeout(
            closeLoading,
            6000
        );

    }

} else {

    closeLoading();

}


/* =====================================================
   HELPERS
===================================================== */

const money =
    value => {

        const number =
            Number(value);

        if (!Number.isFinite(number)) {

            return "۰ تومان";

        }

        return new Intl.NumberFormat(
            "fa-IR"
        ).format(number)
        + " تومان";

    };


const numberFa =
    value => {

        return new Intl.NumberFormat(
            "fa-IR"
        ).format(
            Number(value) || 0
        );

    };


function icon(id) {

    const icons = {

        "i-car":
            "🚗",

        "i-motorcycle":
            "🏍️",

        "i-user":
            "👤",

        "i-crown":
            "👑",

        "i-coin":
            "🪙",

        "i-home2":
            "🏠",

        "i-briefcase":
            "💼",

        "i-plus":
            "+",

        "i-minus":
            "−",

        "i-close":
            "×",

        "i-cart":
            "🛒",

        "i-info":
            "ℹ️",

        "i-check":
            "✓"

    };


    return `
        <span class="icon">
            ${icons[id] || "•"}
        </span>
    `;

}


/* =====================================================
   TOAST
===================================================== */

let toastTimer;


function toast(message) {

    const box =
        document.getElementById(
            "toast"
        );

    if (!box)
        return;


    box.textContent =
        message;

    box.classList.add(
        "show"
    );


    clearTimeout(
        toastTimer
    );


    toastTimer =
        setTimeout(() => {

            box.classList.remove(
                "show"
            );

        }, 2300);

}


/* =====================================================
   PAGE NAVIGATION
===================================================== */

const pages =
    document.querySelectorAll(
        ".page"
    );

const navButtons =
    document.querySelectorAll(
        ".nav"
    );


function openPage(id) {

    const target =
        document.getElementById(
            id
        );

    if (!target)
        return;


    pages.forEach(page => {

        page.classList.toggle(
            "active",
            page.id === id
        );

    });


    navButtons.forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.page === id
        );

    });


    target.scrollTop =
        0;

}


navButtons.forEach(button => {

    button.addEventListener(
        "click",
        () => {

            openPage(
                button.dataset.page
            );

            if (
                button.dataset.page ===
                "cart"
            ) {

                renderCart();

            }

        }
    );

});


document
    .querySelectorAll(
        "[data-back]"
    )
    .forEach(button => {

        button.addEventListener(
            "click",
            () => {

                openPage(
                    button.dataset.back
                    || "home"
                );

            }
        );

    });


/* =====================================================
   SERVER STATUS
===================================================== */

let lastServerData =
    null;


function setServerStatus(
    online,
    players = 0,
    maxPlayers = 0,
    ping = null,
    hostname = ""
) {

    const status =
        document.getElementById(
            "serverStatus"
        );

    const text =
        document.getElementById(
            "statusText"
        );

    const playerText =
        document.getElementById(
            "serverPlayers"
        );

    const playersOnline =
        document.getElementById(
            "playersOnline"
        );

    const serverPing =
        document.getElementById(
            "serverPing"
        );


    if (!status)
        return;


    status.classList.toggle(
        "online",
        online
    );

    status.classList.toggle(
        "offline",
        !online
    );


    if (online) {

        text.textContent =
            "سرور آنلاین است 🟢";

        playerText.textContent =
            hostname ||
            "Seyed RolePlay";

        playersOnline.textContent =
            `${numberFa(players)} / ${numberFa(maxPlayers)}`;


        if (
            ping !== null &&
            Number.isFinite(
                Number(ping)
            )
        ) {

            serverPing.textContent =
                `${numberFa(ping)} ms`;

        } else {

            serverPing.textContent =
                "—";

        }

    } else {

        text.textContent =
            "سرور آفلاین است 🔴";

        playerText.textContent =
            "امکان اتصال وجود ندارد";

        playersOnline.textContent =
            "۰ / ۰";

        serverPing.textContent =
            "—";

    }

}


/*
 * اندازه‌گیری تقریبی زمان پاسخ API
 *
 * این ping، پینگ مستقیم RakNet بازیکن نیست؛
 * زمان پاسخ Query/API است.
 */

async function checkServer() {

    const refresh =
        document.getElementById(
            "refreshServer"
        );


    if (refresh) {

        refresh.disabled =
            true;

        refresh.textContent =
            "⏳ در حال بررسی...";

    }


    const start =
        performance.now();


    try {

        const response =
            await fetch(
                SERVER_API +
                `?t=${Date.now()}`,
                {
                    method: "GET",
                    cache: "no-store"
                }
            );


        if (!response.ok) {

            throw new Error(
                "HTTP " +
                response.status
            );

        }


        const data =
            await response.json();


        const elapsed =
            Math.round(
                performance.now()
                - start
            );


        if (
            !data ||
            data.online !== true
        ) {

            setServerStatus(
                false
            );

            lastServerData =
                null;

            return;

        }


        const players =
            Number(
                data.players
            ) || 0;


        const maxPlayers =
            Number(
                data.maxplayers
            ) || 0;


        const hostname =
            data.hostname ||
            "Seyed RolePlay";


        setServerStatus(
            true,
            players,
            maxPlayers,
            elapsed,
            hostname
        );


        lastServerData = {

            online: true,

            players:
                players,

            maxPlayers:
                maxPlayers,

            ping:
                elapsed,

            hostname:
                hostname

        };


    } catch (error) {

        console.error(
            "SERVER QUERY ERROR:",
            error
        );


        setServerStatus(
            false
        );

        lastServerData =
            null;


    } finally {

        if (refresh) {

            refresh.disabled =
                false;

            refresh.textContent =
                "🔄 بررسی وضعیت سرور";

        }

    }

}


/* =====================================================
   REFRESH SERVER
===================================================== */

const refreshServer =
    document.getElementById(
        "refreshServer"
    );


if (refreshServer) {

    refreshServer.addEventListener(
        "click",
        checkServer
    );

}


/*
 * اولین بررسی
 */

checkServer();


/*
 * هر 30 ثانیه بررسی مجدد
 */

setInterval(
    checkServer,
    30000
);


/* =====================================================
   COPY SERVER IP
===================================================== */

const copyButton =
    document.getElementById(
        "copyIP"
    );


if (copyButton) {

    copyButton.addEventListener(
        "click",
        async event => {

            event.stopPropagation();


            try {

                if (
                    navigator.clipboard &&
                    navigator.clipboard.writeText
                ) {

                    await navigator
                        .clipboard
                        .writeText(
                            SERVER_ADDRESS
                        );

                } else {

                    const input =
                        document.createElement(
                            "input"
                        );

                    input.value =
                        SERVER_ADDRESS;

                    document.body.appendChild(
                        input
                    );

                    input.select();

                    document.execCommand(
                        "copy"
                    );

                    input.remove();

                }


                toast(
                    `آدرس ${SERVER_ADDRESS} کپی شد ✓`
                );


            } catch {

                toast(
                    SERVER_ADDRESS
                );

            }

        }
    );

}


/* =====================================================
   CONNECT TO SERVER
===================================================== */


/*
 * این تابع چند روش مختلف را امتحان می‌کند.
 *
 * اگر AppMint یک Native Bridge با نام
 * Android.connectToSamp داشته باشد،
 * از آن استفاده می‌کنیم.
 *
 * در غیر این صورت URI های رایج را امتحان می‌کنیم.
 */

function connectToServer() {

    toast(
        "در حال اتصال به Seyed RolePlay... 🚀"
    );


    /*
     * روش Native Bridge
     */

    try {

        if (
            window.Android &&
            typeof
            window.Android.connectToSamp ===
            "function"
        ) {

            window.Android.connectToSamp(
                SERVER_IP,
                SERVER_PORT
            );

            return;

        }

    } catch (error) {

        console.error(error);

    }


    /*
     * روش‌های URI
     */

    const urls = [

        `samp://${SERVER_IP}:${SERVER_PORT}`,

        `samp://${SERVER_IP}:${SERVER_PORT}/`,

        `samp://${SERVER_IP}:${SERVER_PORT}?password=`

    ];


    let index = 0;


    function tryNext() {

        if (
            index >= urls.length
        ) {

            toast(
                "کلاینت SA-MP Mobile روی این دستگاه قابل اجرای مستقیم نیست."
            );

            return;

        }


        const url =
            urls[index++];


        const iframe =
            document.createElement(
                "iframe"
            );


        iframe.style.display =
            "none";

        iframe.src =
            url;


        document.body.appendChild(
            iframe
        );


        setTimeout(() => {

            if (
                iframe.parentNode
            ) {

                iframe.remove();

            }

        }, 1500);


        setTimeout(
            tryNext,
            1800
        );

    }


    tryNext();

}


const playButton =
    document.getElementById(
        "playButton"
    );


if (playButton) {

    playButton.addEventListener(
        "click",
        connectToServer
    );

}


/* =====================================================
   STORE DATA
===================================================== */

const products = [

    {
        id: "iran-405",
        name: "پژو ۴۰۵ ایرانی",
        description:
            "خودروی ایرانی ویژه رول‌پلی",
        category: "vehicles",
        subcategory:
            "iranian-cars",
        price: 450000,
        tag: "ایرانی",
        icon: "i-car",
        images: [
            "assets/products/iran-405-1.jpg",
            "assets/products/iran-405-2.jpg"
        ]
    },

    {
        id: "game-infernus",
        name: "Infernus",
        description:
            "خودروی اسپرت کلاسیک بازی",
        category: "vehicles",
        subcategory:
            "game-cars",
        price: 650000,
        tag: "GAME",
        icon: "i-car",
        images: [
            "assets/products/infernus-1.jpg"
        ]
    },

    {
        id: "srp-car",
        name: "SRP Special",
        description:
            "خودروی اختصاصی Seyed RolePlay",
        category: "vehicles",
        subcategory:
            "server-cars",
        price: 1200000,
        tag: "EXCLUSIVE",
        icon: "i-car",
        images: [
            "assets/products/srp-car-1.jpg",
            "assets/products/srp-car-2.jpg"
        ]
    },

    {
        id: "sport-car",
        name: "Sport GT",
        description:
            "خودروی اسپرت ویژه",
        category: "vehicles",
        subcategory:
            "sport-cars",
        price: 900000,
        tag: "SPORT",
        icon: "i-car",
        images: [
            "assets/products/sport-car-1.jpg"
        ]
    },

    {
        id: "srp-bike",
        name: "SRP Racing Bike",
        description:
            "موتورسیکلت اختصاصی سرور",
        category: "vehicles",
        subcategory:
            "exclusive-bikes",
        price: 700000,
        tag: "EXCLUSIVE",
        icon: "i-motorcycle",
        images: [
            "assets/products/srp-bike-1.jpg"
        ]
    },

    {
        id: "game-bike",
        name: "NRG-500",
        description:
            "موتورسیکلت معروف بازی",
        category: "vehicles",
        subcategory:
            "game-bikes",
        price: 500000,
        tag: "GAME",
        icon: "i-motorcycle",
        images: [
            "assets/products/game-bike-1.jpg"
        ]
    },

    {
        id: "sport-bike",
        name: "Racing 1000",
        description:
            "موتورسیکلت مسابقه‌ای",
        category: "vehicles",
        subcategory:
            "sport-bikes",
        price: 850000,
        tag: "SPORT",
        icon: "i-motorcycle",
        images: [
            "assets/products/sport-bike-1.jpg"
        ]
    },

    {
        id: "classic-bike",
        name: "Classic Bike",
        description:
            "موتورسیکلت کلاسیک",
        category: "vehicles",
        subcategory:
            "classic-bikes",
        price: 420000,
        tag: "CLASSIC",
        icon: "i-motorcycle",
        images: [
            "assets/products/classic-bike-1.jpg"
        ]
    },

    {
        id: "iranian-skin",
        name: "اسکین ایرانی",
        description:
            "لباس و ظاهر ایرانی ویژه",
        category: "skins",
        subcategory:
            "iranian-skins",
        price: 250000,
        tag: "IRAN",
        icon: "i-user",
        images: [
            "assets/products/iranian-skin-1.jpg"
        ]
    },

    {
        id: "srp-skin",
        name: "SRP Exclusive Skin",
        description:
            "اسکین اختصاصی سرور",
        category: "skins",
        subcategory:
            "exclusive-skins",
        price: 500000,
        tag: "EXCLUSIVE",
        icon: "i-user",
        images: [
            "assets/products/srp-skin-1.jpg"
        ]
    },

    {
        id: "famous-skin",
        name: "Famous Character",
        description:
            "اسکین شخصیت معروف",
        category: "skins",
        subcategory:
            "famous-skins",
        price: 400000,
        tag: "SPECIAL",
        icon: "i-user",
        images: [
            "assets/products/famous-skin-1.jpg"
        ]
    },

    {
        id: "game-skin",
        name: "GTA Character",
        description:
            "شخصیت اصلی بازی",
        category: "skins",
        subcategory:
            "game-skins",
        price: 180000,
        tag: "GAME",
        icon: "i-user",
        images: [
            "assets/products/game-skin-1.jpg"
        ]
    },

    {
        id: "bronze",
        name: "اشتراک برنزی",
        description:
            "مزایای پایه برای بازیکنان",
        category: "subscriptions",
        subcategory:
            "bronze",
        price: 150000,
        tag: "BRONZE",
        icon: "i-crown",
        images: [
            "assets/products/bronze.jpg"
        ]
    },

    {
        id: "silver",
        name: "اشتراک نقره‌ای",
        description:
            "مزایای بیشتر و امکانات ویژه",
        category: "subscriptions",
        subcategory:
            "silver",
        price: 300000,
        tag: "SILVER",
        icon: "i-crown",
        images: [
            "assets/products/silver.jpg"
        ]
    },

    {
        id: "gold",
        name: "اشتراک طلایی",
        description:
            "اشتراک ویژه بازیکنان حرفه‌ای",
        category: "subscriptions",
        subcategory:
            "gold",
        price: 550000,
        tag: "GOLD",
        icon: "i-crown",
        images: [
            "assets/products/gold.jpg"
        ]
    },

    {
        id: "diamond",
        name: "اشتراک دایموند",
        description:
            "بالاترین سطح اشتراک SRP",
        category: "subscriptions",
        subcategory:
            "diamond",
        price: 950000,
        tag: "DIAMOND",
        icon: "i-crown",
        images: [
            "assets/products/diamond.jpg"
        ]
    },

    {
        id: "game-money",
        name: "پول داخل بازی",
        description:
            "افزایش موجودی حساب داخل بازی",
        category: "items",
        subcategory:
            "game-money",
        price: 100000,
        tag: "MONEY",
        icon: "i-coin",
        images: [
            "assets/products/money.jpg"
        ]
    },

    {
        id: "coins",
        name: "خرید سکه",
        description:
            "افزایش سکه حساب SRP",
        category: "items",
        subcategory:
            "coins",
        price: 120000,
        tag: "COINS",
        icon: "i-coin",
        images: [
            "assets/products/coins.jpg"
        ]
    },

    {
        id: "exclusive-weapon",
        name: "اسلحه اختصاصی",
        description:
            "سلاح ویژه برای سرور",
        category: "items",
        subcategory:
            "exclusive-weapons",
        price: 750000,
        tag: "EXCLUSIVE",
        icon: "i-check",
        images: [
            "assets/products/exclusive-weapon.jpg"
        ]
    },

    {
        id: "game-weapon",
        name: "اسلحه خود بازی",
        description:
            "سلاح استاندارد بازی",
        category: "items",
        subcategory:
            "game-weapons",
        price: 300000,
        tag: "GAME",
        icon: "i-check",
        images: [
            "assets/products/game-weapon.jpg"
        ]
    },

    {
        id: "exclusive-item",
        name: "آیتم اختصاصی",
        description:
            "آیتم ویژه دنیای SRP",
        category: "items",
        subcategory:
            "exclusive-items",
        price: 350000,
        tag: "SPECIAL",
        icon: "i-check",
        images: [
            "assets/products/exclusive-item.jpg"
        ]
    },

    {
        id: "extra-item",
        name: "آیتم اضافی",
        description:
            "آیتم کاربردی برای بازیکن",
        category: "items",
        subcategory:
            "extra-items",
        price: 200000,
        tag: "ITEM",
        icon: "i-check",
        images: [
            "assets/products/extra-item.jpg"
        ]
    },

    {
        id: "house",
        name: "خانه داخل بازی",
        description:
            "خرید خانه اختصاصی در شهر",
        category: "items",
        subcategory:
            "houses",
        price: 2500000,
        tag: "PROPERTY",
        icon: "i-home2",
        images: [
            "assets/products/house.jpg"
        ]
    },

    {
        id: "business",
        name: "بیزینس داخل بازی",
        description:
            "خرید کسب‌وکار اختصاصی",
        category: "items",
        subcategory:
            "businesses",
        price: 4500000,
        tag: "BUSINESS",
        icon: "i-briefcase",
        images: [
            "assets/products/business.jpg"
        ]
    }

];


/* =====================================================
   CATEGORY CONFIG
===================================================== */

const categoryConfig = {

    all: [],

    vehicles: [

        [
            "iranian-cars",
            "خودروهای ایرانی"
        ],

        [
            "game-cars",
            "خودروهای خود بازی"
        ],

        [
            "server-cars",
            "خودروهای اختصاصی سرور"
        ],

        [
            "sport-cars",
            "خودروهای اسپرت"
        ],

        [
            "exclusive-bikes",
            "موتورهای اختصاصی"
        ],

        [
            "game-bikes",
            "موتورهای خود بازی"
        ],

        [
            "sport-bikes",
            "موتورهای اسپرت"
        ],

        [
            "classic-bikes",
            "موتورهای کلاسیک"
        ]

    ],

    skins: [

        [
            "iranian-skins",
            "اسکین‌های ایرانی"
        ],

        [
            "exclusive-skins",
            "اسکین‌های اختصاصی"
        ],

        [
            "famous-skins",
            "اسکین شخصیت‌های معروف"
        ],

        [
            "game-skins",
            "اسکین‌های خود بازی"
        ]

    ],

    subscriptions: [

        [
            "bronze",
            "اشتراک برنزی"
        ],

        [
            "silver",
            "اشتراک نقره‌ای"
        ],

        [
            "gold",
            "اشتراک طلایی"
        ],

        [
            "diamond",
            "اشتراک دایموند"
        ]

    ],

    items: [

        [
            "game-money",
            "پول داخل بازی"
        ],

        [
            "coins",
            "خرید سکه"
        ],

        [
            "exclusive-weapons",
            "اسلحه‌های اختصاصی"
        ],

        [
            "game-weapons",
            "اسلحه خود بازی"
        ],

        [
            "exclusive-items",
            "آیتم‌های اختصاصی"
        ],

        [
            "extra-items",
            "آیتم‌های اضافی"
        ],

        [
            "houses",
            "خانه داخل بازی"
        ],

        [
            "businesses",
            "بیزینس داخل بازی"
        ]

    ]

};


let currentCategory =
    "all";

let currentSubcategory =
    "all";


const productsContainer =
    document.getElementById(
        "products"
    );

const productCount =
    document.getElementById(
        "productCount"
    );

const subCategories =
    document.getElementById(
        "subCategories"
    );


/* =====================================================
   PRODUCT IMAGE
===================================================== */

function productImage(product) {

    const src =
        product.images &&
        product.images.length
            ? product.images[0]
            : "";


    if (!src) {

        return `
            <div class="product-placeholder">
                ${icon(product.icon)}
            </div>
        `;

    }


    return `

        <img
            src="${src}"
            alt="${product.name}"
            loading="lazy"
            onerror="
                this.style.display='none';
                this.nextElementSibling.style.display='flex';
            "
        >

        <div
            class="product-placeholder"
            style="display:none">

            ${icon(product.icon)}

        </div>

    `;

}


/* =====================================================
   PRODUCT CARD
===================================================== */

function productCard(product) {

    return `

        <article
            class="product">

            <div
                class="product-image"
                data-product="${product.id}">

                ${productImage(product)}

                <span
                    class="product-tag">

                    ${product.tag}

                </span>

            </div>


            <strong
                class="product-title">

                ${product.name}

            </strong>


            <small
                class="product-description">

                ${product.description}

            </small>


            <div
                class="product-bottom">

                <span
                    class="product-price">

                    ${money(product.price)}

                </span>


                <button
                    class="add-cart"
                    data-add="${product.id}">

                    ${icon("i-plus")}

                </button>

            </div>

        </article>

    `;

}


/* =====================================================
   RENDER PRODUCTS
===================================================== */

function renderProducts() {

    const list =
        products.filter(
            product => {

                const categoryMatch =
                    currentCategory === "all" ||
                    product.category ===
                    currentCategory;


                const subMatch =
                    currentSubcategory === "all" ||
                    product.subcategory ===
                    currentSubcategory;


                return (
                    categoryMatch &&
                    subMatch
                );

            }
        );


    productCount.textContent =
        `${numberFa(list.length)} محصول`;


    if (!list.length) {

        productsContainer.innerHTML = `

            <div
                class="cart-empty">

                ${icon("i-info")}

                <h2>
                    محصولی پیدا نشد
                </h2>

                <p>
                    دسته دیگری را انتخاب کنید.
                </p>

            </div>

        `;

        return;

    }


    productsContainer.innerHTML =
        list
            .map(productCard)
            .join("");


    productsContainer
        .querySelectorAll(
            "[data-add]"
        )
        .forEach(button => {

            button.addEventListener(
                "click",
                event => {

                    event.stopPropagation();

                    addToCart(
                        button.dataset.add
                    );

                }
            );

        });


    productsContainer
        .querySelectorAll(
            ".product-image"
        )
        .forEach(image => {

            image.addEventListener(
                "click",
                () => {

                    openProduct(
                        image.dataset.product
                    );

                }
            );

        });

}


/* =====================================================
   SUBCATEGORIES
===================================================== */

function renderSubCategories() {

    const config =
        categoryConfig[
            currentCategory
        ] || [];


    if (!config.length) {

        subCategories.innerHTML =
            "";

        return;

    }


    subCategories.innerHTML = `

        <button
            class="sub-category active"
            data-sub="all">

            همه

        </button>

        ${
            config
                .map(item => `

                    <button
                        class="sub-category"
                        data-sub="${item[0]}">

                        ${item[1]}

                    </button>

                `)
                .join("")
        }

    `;


    subCategories
        .querySelectorAll(
            "[data-sub]"
        )
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    subCategories
                        .querySelectorAll(
                            ".sub-category"
                        )
                        .forEach(item => {

                            item.classList.remove(
                                "active"
                            );

                        });


                    button.classList.add(
                        "active"
                    );


                    currentSubcategory =
                        button.dataset.sub;


                    renderProducts();

                }
            );

        });

}


/* =====================================================
   STORE TABS
===================================================== */

document
    .querySelectorAll(
        ".store-tab"
    )
    .forEach(button => {

        button.addEventListener(
            "click",
            () => {

                document
                    .querySelectorAll(
                        ".store-tab"
                    )
                    .forEach(item => {

                        item.classList.remove(
                            "active"
                        );

                    });


                button.classList.add(
                    "active"
                );


                currentCategory =
                    button.dataset.filter;


                currentSubcategory =
                    "all";


                renderSubCategories();

                renderProducts();

            }
        );

    });


/* =====================================================
   CART
===================================================== */

let cart = [];


try {

    const saved =
        localStorage.getItem(
            "srp-cart"
        );


    const parsed =
        JSON.parse(
            saved || "[]"
        );


    if (
        Array.isArray(parsed)
    ) {

        cart =
            parsed;

    }

} catch {

    cart = [];

}


function saveCart() {

    localStorage.setItem(
        "srp-cart",
        JSON.stringify(cart)
    );

}


function findProduct(id) {

    return products.find(
        product =>
            product.id === id
    );

}


function addToCart(id) {

    const product =
        findProduct(id);


    if (!product)
        return;


    const existing =
        cart.find(
            item =>
                item.id === id
        );


    if (existing) {

        existing.quantity += 1;

    } else {

        cart.push({

            id: id,

            quantity: 1

        });

    }


    saveCart();

    updateCartBadge();

    renderCart();


    toast(
        `${product.name} به سبد خرید اضافه شد`
    );

}


function removeFromCart(id) {

    cart =
        cart.filter(
            item =>
                item.id !== id
        );


    saveCart();

    updateCartBadge();

    renderCart();

}


function changeQuantity(
    id,
    amount
) {

    const item =
        cart.find(
            cartItem =>
                cartItem.id === id
        );


    if (!item)
        return;


    item.quantity +=
        amount;


    if (
        item.quantity <= 0
    ) {

        removeFromCart(id);

        return;

    }


    saveCart();

    updateCartBadge();

    renderCart();

}


function getCartCount() {

    return cart.reduce(
        (total, item) =>
            total +
            Number(
                item.quantity || 0
            ),
        0
    );

}


function getCartTotal() {

    return cart.reduce(
        (total, item) => {

            const product =
                findProduct(
                    item.id
                );


            if (!product)
                return total;


            return total +
                (
                    Number(
                        product.price
                    ) *
                    Number(
                        item.quantity || 0
                    )
                );

        },
        0
    );

}


function updateCartBadge() {

    const badge =
        document.getElementById(
            "cartCount"
        );


    if (!badge)
        return;


    badge.textContent =
        numberFa(
            getCartCount()
        );

}


/* =====================================================
   RENDER CART
===================================================== */

function renderCart() {

    const container =
        document.getElementById(
            "cartContent"
        );


    if (!container)
        return;


    if (!cart.length) {

        container.innerHTML = `

            <div
                class="cart-empty">

                ${icon("i-cart")}

                <h2>
                    سبد خرید خالی است
                </h2>

                <p>
                    هنوز محصولی به سبد خرید
                    اضافه نکرده‌اید.
                </p>

            </div>

        `;

        return;

    }


    const total =
        getCartTotal();


    container.innerHTML = `

        <div
            class="cart-items">

            ${
                cart
                    .map(item => {

                        const product =
                            findProduct(
                                item.id
                            );


                        if (!product)
                            return "";


                        const image =
                            product.images &&
                            product.images.length
                                ? product.images[0]
                                : "";


                        return `

                            <div
                                class="cart-item">

                                <div
                                    class="cart-item-image">

                                    ${
                                        image
                                            ? `
                                                <img
                                                    src="${image}"
                                                    alt="${product.name}">
                                            `
                                            : icon(
                                                product.icon
                                            )
                                    }

                                </div>


                                <div
                                    class="cart-item-info">

                                    <strong>
                                        ${product.name}
                                    </strong>

                                    <small>
                                        ${money(product.price)}
                                    </small>


                                    <div
                                        class="quantity">

                                        <button
                                            data-minus="${product.id}">

                                            −

                                        </button>


                                        <span>
                                            ${numberFa(
                                                item.quantity
                                            )}
                                        </span>


                                        <button
                                            data-plus="${product.id}">

                                            +

                                        </button>

                                    </div>

                                </div>


                                <button
                                    class="cart-remove"
                                    data-remove="${product.id}">

                                    ×

                                </button>

                            </div>

                        `;

                    })
                    .join("")
            }

        </div>


        <div
            class="cart-summary">

            <div
                class="summary-row">

                <small>
                    تعداد محصولات
                </small>

                <span>
                    ${numberFa(
                        getCartCount()
                    )}
                </span>

            </div>


            <div
                class="summary-row">

                <small>
                    جمع کالاها
                </small>

                <span>
                    ${money(total)}
                </span>

            </div>


            <div
                class="summary-total">

                <span>
                    مبلغ نهایی
                </span>

                <strong>
                    ${money(total)}
                </strong>

            </div>


            <button
                class="checkout-button"
                id="checkout">

                ادامه و ثبت سفارش

            </button>

        </div>

    `;


    container
        .querySelectorAll(
            "[data-minus]"
        )
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    changeQuantity(
                        button.dataset.minus,
                        -1
                    );

                }
            );

        });


    container
        .querySelectorAll(
            "[data-plus]"
        )
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    changeQuantity(
                        button.dataset.plus,
                        1
                    );

                }
            );

        });


    container
        .querySelectorAll(
            "[data-remove]"
        )
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    removeFromCart(
                        button.dataset.remove
                    );

                    toast(
                        "محصول از سبد حذف شد"
                    );

                }
            );

        });


    const checkout =
        document.getElementById(
            "checkout"
        );


    if (checkout) {

        checkout.addEventListener(
            "click",
            () => {

                toast(
                    "سیستم پرداخت در مرحله بعد فعال می‌شود"
                );

            }
        );

    }

}


/* =====================================================
   CART BUTTON
===================================================== */

const cartButton =
    document.getElementById(
        "cartButton"
    );


if (cartButton) {

    cartButton.addEventListener(
        "click",
        () => {

            renderCart();

            openPage(
                "cart"
            );

        }
    );

}


/* =====================================================
   PRODUCT DETAIL
===================================================== */

let galleryTimer =
    null;


function openProduct(id) {

    const product =
        findProduct(id);


    if (!product)
        return;


    const container =
        document.getElementById(
            "productDetailContent"
        );


    if (!container)
        return;


    if (galleryTimer) {

        clearInterval(
            galleryTimer
        );

        galleryTimer =
            null;

    }


    const images =
        Array.isArray(
            product.images
        )
        ? product.images
        : [];


    let currentImage =
        0;


    container.innerHTML = `

        <div
            class="detail-gallery">

            ${
                images.length
                    ? `
                        <img
                            id="detailImage"
                            src="${images[0]}"
                            alt="${product.name}">
                    `
                    : `
                        <div
                            class="product-placeholder">

                            ${icon(
                                product.icon
                            )}

                        </div>
                    `
            }


            ${
                images.length > 1
                    ? `
                        <div
                            class="gallery-dots">

                            ${
                                images
                                    .map(
                                        (_, index) => `

                                            <span
                                                class="${
                                                    index === 0
                                                        ? "active"
                                                        : ""
                                                }"
                                                data-gallery-dot="${index}">
                                            </span>

                                        `
                                    )
                                    .join("")
                            }

                        </div>
                    `
                    : ""
            }

        </div>


        <div
            class="detail-info">

            <span
                class="product-tag">

                ${product.tag}

            </span>


            <h2>
                ${product.name}
            </h2>


            <p>
                ${product.description}
            </p>


            <div
                class="detail-price">

                ${money(product.price)}

            </div>


            <div
                class="detail-actions">

                <button
                    class="buy-button"
                    id="detailBuy">

                    خرید محصول

                </button>


                <button
                    class="detail-cart-button"
                    id="detailCart">

                    افزودن به سبد

                </button>

            </div>

        </div>

    `;


    if (images.length > 1) {

        const image =
            document.getElementById(
                "detailImage"
            );


        const dots =
            document.querySelectorAll(
                "[data-gallery-dot]"
            );


        function changeImage(index) {

            currentImage =
                index;


            if (image) {

                image.style.opacity =
                    "0";


                setTimeout(() => {

                    image.src =
                        images[index];

                    image.style.opacity =
                        "1";

                }, 120);

            }


            dots.forEach(
                (dot, dotIndex) => {

                    dot.classList.toggle(
                        "active",
                        dotIndex === index
                    );

                }
            );

        }


        dots.forEach(dot => {

            dot.addEventListener(
                "click",
                () => {

                    changeImage(
                        Number(
                            dot.dataset
                                .galleryDot
                        )
                    );

                }
            );

        });


        galleryTimer =
            setInterval(
                () => {

                    currentImage =
                        (
                            currentImage + 1
                        ) %
                        images.length;


                    changeImage(
                        currentImage
                    );

                },
                3500
            );

    }


    const detailCart =
        document.getElementById(
            "detailCart"
        );


    if (detailCart) {

        detailCart.addEventListener(
            "click",
            () => {

                addToCart(
                    product.id
                );

            }
        );

    }


    const detailBuy =
        document.getElementById(
            "detailBuy"
        );


    if (detailBuy) {

        detailBuy.addEventListener(
            "click",
            () => {

                addToCart(
                    product.id
                );

                openPage(
                    "cart"
                );

            }
        );

    }


    openPage(
        "productDetail"
    );

}


/* =====================================================
   THEME
===================================================== */

const themeButtons =
    document.querySelectorAll(
        ".theme-buttons button"
    );


function applyTheme(theme) {

    if (theme === "light") {

        document.body.classList.add(
            "light"
        );

    }

    else if (theme === "dark") {

        document.body.classList.remove(
            "light"
        );

    }

    else {

        const prefersDark =
            window.matchMedia(
                "(prefers-color-scheme: dark)"
            ).matches;


        document.body.classList.toggle(
            "light",
            !prefersDark
        );

    }


    themeButtons.forEach(
        button => {

            button.classList.toggle(
                "active",
                button.dataset.theme ===
                theme
            );

        }
    );

}


themeButtons.forEach(
    button => {

        button.addEventListener(
            "click",
            () => {

                const theme =
                    button.dataset.theme;


                localStorage.setItem(
                    "srp-theme",
                    theme
                );


                applyTheme(
                    theme
                );

            }
        );

    }
);


const savedTheme =
    localStorage.getItem(
        "srp-theme"
    ) ||
    "dark";


applyTheme(
    savedTheme
);


/* =====================================================
   EFFECTS
===================================================== */

const effects =
    document.getElementById(
        "effects"
    );


const effectsSaved =
    localStorage.getItem(
        "srp-effects"
    );


if (
    effects &&
    effectsSaved === "off"
) {

    effects.checked =
        false;

    document.body.classList.add(
        "no-effects"
    );

}


if (effects) {

    effects.addEventListener(
        "change",
        () => {

            const disabled =
                !effects.checked;


            document.body.classList.toggle(
                "no-effects",
                disabled
            );


            localStorage.setItem(
                "srp-effects",
                disabled
                    ? "off"
                    : "on"
            );

        }
    );

}


/* =====================================================
   INITIALIZE
===================================================== */

renderSubCategories();

renderProducts();

renderCart();

updateCartBadge();


});