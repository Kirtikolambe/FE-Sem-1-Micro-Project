
let selectedService = "";

// Demo Workers
const workers = [
    {id: 1, name: "Rahul Patil", service: "Plumber", area: "Thane", experience: 2, phone: "9000000001"},
    {id: 2, name: "Amit Sharma", service: "Electrician", area: "Thane", experience: 3, phone: "9000000002"},
    {id: 3, name: "Sagar More", service: "Carpenter", area: "Thane", experience: 4, phone: "9000000003"},
    {id: 4, name: "Vijay Jadhav", service: "Painter", area: "Thane", experience: 2, phone: "9000000004"},

    {id: 5, name: "Rohit Singh", service: "Plumber", area: "Kurla", experience: 3, phone: "9000000005"},
    {id: 6, name: "Akash Gupta", service: "Electrician", area: "Kurla", experience: 2, phone: "9000000006"},
    {id: 7, name: "Kunal More", service: "Carpenter", area: "Kurla", experience: 5, phone: "9000000007"},
    {id: 8, name: "Rajesh Kumar", service: "Painter", area: "Kurla", experience: 3, phone: "9000000008"},

    {id: 9, name: "Sahil Patil", service: "Plumber", area: "Ghatkopar", experience: 4, phone: "9000000009"},
    {id: 10, name: "Nikhil Shah", service: "Electrician", area: "Ghatkopar", experience: 3, phone: "9000000010"},
    {id: 11, name: "Om Desai", service: "Carpenter", area: "Ghatkopar", experience: 2, phone: "9000000011"},
    {id: 12, name: "Manoj Pawar", service: "Painter", area: "Ghatkopar", experience: 4, phone: "9000000012"}
];

function getWorkerList() {
    return JSON.parse(
        localStorage.getItem("workerRequests") || "[]"
    );
}

function getBookingList() {
    return JSON.parse(
        localStorage.getItem("homeAssistBookings") || "[]"
    );
}

// Select Service
function selectService(service, button) {

    selectedService = service;

    document.querySelectorAll(".service-options button")
        .forEach(btn => btn.classList.remove("selected"));

    button.classList.add("selected");
}

// Search Workers
function searchWorkers() {

    const area = document.getElementById("area").value;
    const results = document.getElementById("results");

    if (area === "" || selectedService === "") {
        results.innerHTML = "Please select Area and Service.";
        return;
    }

    const approvedWorkers = getWorkerList().filter(
        w => w.status === "Approved"
    );

    const allWorkers = [...workers, ...approvedWorkers];

    const filteredWorkers = allWorkers.filter(worker =>
        worker.area === area &&
        worker.service === selectedService
    );

    if (filteredWorkers.length === 0) {
        results.innerHTML = "No workers available.";
        return;
    }

    let output = "<h3>Available Workers</h3>";

    filteredWorkers.forEach(worker => {

        output += `
            <div class="worker-card">
                <h3>${worker.name}</h3>
                <p>Service: ${worker.service}</p>
                <p>Area: ${worker.area}</p>
                <p>Experience: ${worker.experience} Years</p>
                <p>Availability: Available</p>
                <p>Mobile: Hidden until booking confirmation</p>

                <button class="search-btn"
                    onclick="openBookingForm(${worker.id})">
                    Book Now
                </button>
            </div>
        `;
    });

    results.innerHTML = output;
}

// Open Booking Form
function openBookingForm(workerId) {

    const allWorkers = [
        ...workers,
        ...getWorkerList().filter(w => w.status === "Approved")
    ];

    const worker = allWorkers.find(w => w.id === workerId);

    if (!worker) {
        alert("Worker not found.");
        return;
    }

    const results = document.getElementById("results");

    results.innerHTML = `
        <div class="booking-form">

            <h2>Book Your Service</h2>

            <h3>${worker.name}</h3>
            <p>${worker.service} - ${worker.area}</p>

            <form onsubmit="submitBooking(event, ${worker.id})">

                <input type="text" id="customerName"
                    placeholder="Customer Name" required>

                <input type="tel" id="customerMobile"
                    placeholder="Mobile Number"
                    pattern="[0-9]{10}" required>

                <textarea id="customerAddress"
                    placeholder="Your Address" required></textarea>

                <label>Select Date:</label>
                <input type="date" id="bookingDate" required>

                <label>Select Time:</label>
                <input type="time" id="bookingTime" required>

                <button type="submit" class="search-btn">
                    Submit Booking
                </button>

            </form>
        </div>
    `;
}

// Submit Booking
function submitBooking(event, workerId) {

    event.preventDefault();

    const allWorkers = [
        ...workers,
        ...getWorkerList().filter(w => w.status === "Approved")
    ];

    const worker = allWorkers.find(w => w.id === workerId);

    if (!worker) {
        alert("Worker not found.");
        return;
    }

    const booking = {
        id: Date.now(),
        customerName: document.getElementById("customerName").value,
        customerMobile: document.getElementById("customerMobile").value,
        address: document.getElementById("customerAddress").value,
        date: document.getElementById("bookingDate").value,
        time: document.getElementById("bookingTime").value,
        workerName: worker.name,
        workerPhone: worker.phone || worker.mobile,
        service: worker.service,
        area: worker.area,
        status: "Pending"
    };

    let bookings = getBookingList();
    bookings.push(booking);

    localStorage.setItem(
        "homeAssistBookings",
        JSON.stringify(bookings)
    );

    document.getElementById("results").innerHTML = `
        <div class="booking-form">
            <h2>Booking Request Submitted!</h2>
            <p>Thank you, ${booking.customerName}.</p>
            <p>Booking ID: ${booking.id}</p>
            <p>Status: Pending Confirmation</p>
            <p>Worker Contact: Hidden</p>

            <button class="search-btn"
                onclick="checkBookingStatus(${booking.id})">
                Check Booking Status
            </button>
        </div>
    `;
}

// Admin Panel
function toggleAdminPanel() {

    const panel = document.getElementById("adminPanel");

    if (panel.style.display === "none") {

        panel.style.display = "block";

        renderAdminBookings();
        showRegisteredWorkers();

    } else {
        panel.style.display = "none";
    }
}

// Show Booking Requests
function renderAdminBookings() {

    const bookings = getBookingList();
    const container = document.getElementById("adminBookings");

    if (bookings.length === 0) {
        container.innerHTML = "<p>No booking requests found.</p>";
        return;
    }

    container.innerHTML = bookings.map(booking => `
        <div class="admin-booking-card">

            <h3>${booking.customerName}</h3>

            <p>Customer Mobile: ${booking.customerMobile}</p>
            <p>Worker: ${booking.workerName}</p>
            <p>Service: ${booking.service}</p>
            <p>Area: ${booking.area}</p>
            <p>Address: ${booking.address}</p>
            <p>Date: ${booking.date}</p>
            <p>Time: ${booking.time}</p>
            <p>Status: ${booking.status}</p>

            ${booking.status === "Pending" ?
            `<button class="search-btn"
                onclick="confirmBooking(${booking.id})">
                Confirm Booking
            </button>` :
            `<p>Worker Contact: ${booking.workerPhone}</p>`}

        </div>
    `).join("");
}

// Confirm Booking
function confirmBooking(bookingId) {

    let bookings = getBookingList();

    bookings = bookings.map(booking => {

        if (booking.id === bookingId) {
            booking.status = "Confirmed";
        }

        return booking;
    });

    localStorage.setItem(
        "homeAssistBookings",
        JSON.stringify(bookings)
    );

    renderAdminBookings();
}

// Check Booking Status
function checkBookingStatus(bookingId) {

    const booking = getBookingList().find(
        b => b.id === bookingId
    );

    const results = document.getElementById("results");

    if (!booking) {
        results.innerHTML = "Booking not found.";
        return;
    }

    if (booking.status === "Confirmed") {

        results.innerHTML = `
            <div class="booking-form">
                <h2>Booking Confirmed!</h2>
                <p>Worker: ${booking.workerName}</p>
                <p>Status: Confirmed</p>
                <p>Worker Mobile: ${booking.workerPhone}</p>
            </div>
        `;

    } else {

        results.innerHTML = `
            <div class="booking-form">
                <h2>Booking Pending</h2>
                <p>Your booking is waiting for confirmation.</p>
                <p>Worker Contact: Hidden</p>
            </div>
        `;
    }
}

// Register Worker
function registerWorker(event) {

    event.preventDefault();

    const worker = {
        id: Date.now(),
        name: document.getElementById("workerName").value,
        mobile: document.getElementById("workerMobile").value,
        service: document.getElementById("workerService").value,
        area: document.getElementById("workerArea").value,
        experience: document.getElementById("workerExperience").value,
        status: "Pending"
    };

    let list = getWorkerList();

    list.push(worker);

    localStorage.setItem(
        "workerRequests",
        JSON.stringify(list)
    );

    alert("Registration Submitted Successfully!");

    event.target.reset();
}

// Show Registered Workers
function showRegisteredWorkers() {

    const list = getWorkerList();

    const box = document.getElementById("registeredWorkers");

    if (list.length === 0) {
        box.innerHTML = "<p>No workers registered.</p>";
        return;
    }

    box.innerHTML = list.map((w, i) => `
        <div class="admin-booking-card">

            <h3>${w.name}</h3>
            <p>Mobile: ${w.mobile}</p>
            <p>Service: ${w.service}</p>
            <p>Area: ${w.area}</p>
            <p>Experience: ${w.experience} Years</p>
            <p>Status: ${w.status}</p>

            ${w.status !== "Approved" ?
            `<button class="search-btn"
                onclick="approveWorker(${i})">
                Approve
            </button>` :
            `<p>Worker Approved!</p>`}

        </div>
    `).join("");
}

// Approve Worker
function approveWorker(index) {

    let list = getWorkerList();

    if (!list[index]) {
        alert("Worker not found.");
        return;
    }

    list[index].status = "Approved";
    list[index].phone = list[index].mobile;

    localStorage.setItem(
        "workerRequests",
        JSON.stringify(list)
    );

    showRegisteredWorkers();
}

// Clear Booking History
function clearBookingHistory() {

    if (!confirm("Delete all booking history?")) {
        return;
    }

    localStorage.removeItem("homeAssistBookings");

    alert("Booking History Cleared!");

    renderAdminBookings();
}

// Clear Worker History
function clearWorkerHistory() {

    if (!confirm("Delete all worker registrations?")) {
        return;
    }

    localStorage.removeItem("workerRequests");

    alert("Worker History Cleared!");

    showRegisteredWorkers();
}

function viewCustomerHistory() {
    const mobile = document.getElementById("historyMobile").value.trim();
    const bookings = getBookingList();

    const myBookings = bookings.filter(
        booking => booking.customerMobile === mobile
    );

    const output = document.getElementById("customerBookings");

    if (mobile === "") {
        output.innerHTML = "Please enter your mobile number.";
        return;
    }

    if (myBookings.length === 0) {
        output.innerHTML = "No bookings found.";
        return;
    }

    output.innerHTML = myBookings.map(booking => `
        <div class="worker-card">
            <h3>Booking ID: ${booking.id}</h3>
            <p>Worker: ${booking.workerName}</p>
            <p>Service: ${booking.service}</p>
            <p>Date: ${booking.date}</p>
            <p>Status: ${booking.status}</p>
        </div>
    `).join("");
}

function adminLogin() {
    const password = document.getElementById("adminPassword").value;
    const message = document.getElementById("loginMessage");

    if (password === "admin123") {
        document.getElementById("adminPanel").style.display = "block";
        document.getElementById("adminLogin").style.display = "none";

        toggleAdminPanel();
    } else {
        message.innerText = "Incorrect Password!";
    }
}
function showAdminLogin() {
    document.getElementById("adminLogin").style.display = "block";
}
function adminLogin() {
    const password = document.getElementById("adminPassword").value;
    const message = document.getElementById("loginMessage");

    if (password === "admin123") {

        document.getElementById("adminPanel").style.display = "block";
        document.getElementById("adminLogin").style.display = "none";

        renderAdminBookings();
        showRegisteredWorkers();

    } else {
        message.innerText = "Incorrect Password!";
    }
}
function toggleAdminPanel() {

    const panel = document.getElementById("adminPanel");
    const login = document.getElementById("adminLogin");

    if (panel.style.display === "block") {
        panel.style.display = "none";
    } else {
        login.style.display = "block";
    }
}