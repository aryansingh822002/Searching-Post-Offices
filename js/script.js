let userIP = "";
let postOfficesData = [];

// Step 1: Get IP Address
async function fetchIP() {
  try {
    let res = await fetch("https://api.ipify.org?format=json");
    let data = await res.json();
    userIP = data.ip;
    document.getElementById("ipAddress").innerText =
      "Your Current IP Address is " + userIP;
  } catch (e) {
    console.error(e);
    document.getElementById("ipAddress").innerText = "Unable to fetch IP";
  }
}

fetchIP();

// Step 2: Fetch user info from ipapi
async function getUserInfo() {
  document.getElementById("landingPage").style.display = "none";
  document.getElementById("infoSection").style.display = "block";

  try {
    let res = await fetch(`https://ipapi.co/${userIP}/json/`);
    let data = await res.json();
    console.log("User Info:", data); // Debug

    document.getElementById("ip").innerText = data.ip || "N/A";
    document.getElementById("city").innerText = data.city || "N/A";
    document.getElementById("region").innerText = data.region || "N/A";
    document.getElementById("org").innerText = data.org || "N/A";
    document.getElementById("lat").innerText = data.latitude || "N/A";
    document.getElementById("lon").innerText = data.longitude || "N/A";
    document.getElementById("timezone").innerText = data.timezone || "N/A";

    // Map
    if (data.latitude && data.longitude) {
      document.getElementById("map").innerHTML = `
        <iframe width="100%" height="300"
          src="https://maps.google.com/maps?q=${data.latitude},${data.longitude}&hl=es;&output=embed">
        </iframe>`;
    }

    // Time
    if (data.timezone) {
      setInterval(() => {
        let options = { timeZone: data.timezone, timeStyle: 'medium', hourCycle: 'h24', dateStyle: 'medium' };
        document.getElementById("datetime").innerText =
          new Date().toLocaleString("en-US", options);
      }, 1000);
    }

    // Post Offices
    if (data.postal) {
      let postRes = await fetch(`https://api.postalpincode.in/pincode/${data.postal}`);
      let postData = await postRes.json();

      if (postData[0].Status === "Success") {
        postOfficesData = postData[0].PostOffice;
        displayPostOffices(postOfficesData);
      } else {
        document.getElementById("postOfficesList").innerHTML =
          "<p>No Post Office data found.</p>";
      }
    } else {
      document.getElementById("postOfficesList").innerHTML =
        "<p>No Postal Code found from API.</p>";
    }

  } catch (e) {
    console.error("Error fetching user info", e);
  }
}


// Step 6: Display Post Offices
function displayPostOffices(offices) {
  let container = document.getElementById("postOfficesList");
  container.innerHTML = "";
  offices.forEach((office) => {
    let div = document.createElement("div");
    div.className = "office";
    div.innerHTML = `
          <h3>${office.Name}</h3>
          <p><b>Branch Type:</b> ${office.BranchType}</p>
          <p><b>Delivery Status:</b> ${office.DeliveryStatus}</p>
          <p><b>District:</b> ${office.District}</p>
          <p><b>Division:</b> ${office.Division}</p>
        `;
    container.appendChild(div);
  });
}

// Step 7: Filter Search
function filterPostOffices() {
  let query = document.getElementById("searchBox").value.toLowerCase();
  let filtered = postOfficesData.filter(
    (office) =>
      office.Name.toLowerCase().includes(query) ||
      office.BranchType.toLowerCase().includes(query)
  );
  displayPostOffices(filtered);
}
