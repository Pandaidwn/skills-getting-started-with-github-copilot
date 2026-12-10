document.addEventListener("DOMContentLoaded", () => {
  const activitiesList = document.getElementById("activities-list");
  const activitySelect = document.getElementById("activity");
  const signupForm = document.getElementById("signup-form");
  const messageDiv = document.getElementById("message");

  async function fetchActivities() {
    try {
      const response = await fetch("/activities");
      const activities = await response.json();

      activitiesList.innerHTML = "";
      activitySelect.innerHTML = '<option value="">-- Select an activity --</option>';

      Object.entries(activities).forEach(([name, details]) => {
        const activityCard = document.createElement("div");
        activityCard.className = "activity-card";

        const spotsLeft = details.max_participants - details.participants.length;
        const participantsHtml = details.participants.length > 0
          ? "<ul class=\"participants-list\">" + details.participants.map(p => "<li><span>" + p + "</span><button type=\"button\" class=\"delete-participant\" title=\"Unregister participant\">&#x2715;</button></li>").join("") + "</ul>"
          : "<p class=\"no-participants\">No participants yet</p>";

        activityCard.innerHTML =
          "<h4>" + name + "</h4>" +
          "<p>" + details.description + "</p>" +
          "<p><strong>Schedule:</strong> " + details.schedule + "</p>" +
          "<p><strong>Availability:</strong> " + spotsLeft + " spots left</p>" +
          "<div class=\"participants-section\"><strong>Participants:</strong>" + participantsHtml + "</div>";

        activitiesList.appendChild(activityCard);

        const buttons = activityCard.querySelectorAll(".delete-participant");
        buttons.forEach((btn, idx) => {
          const email = details.participants[idx];
          btn.addEventListener("click", async () => {
            try {
              const res = await fetch("/activities/" + encodeURIComponent(name) + "/unregister?email=" + encodeURIComponent(email), { method: "DELETE" });
              if (res.ok) {
                await fetchActivities();
              }
            } catch (err) {
              console.error("Error unregistering:", err);
            }
          });
        });

        const option = document.createElement("option");
        option.value = name;
        option.textContent = name;
        activitySelect.appendChild(option);
      });
    } catch (error) {
      activitiesList.innerHTML = "<p>Failed to load activities. Please try again later.</p>";
      console.error("Error fetching activities:", error);
    }
  }

  signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const email = document.getElementById("email").value;
    const activity = document.getElementById("activity").value;
    try {
      const response = await fetch("/activities/" + encodeURIComponent(activity) + "/signup?email=" + encodeURIComponent(email), { method: "POST" });
      const result = await response.json();
      if (response.ok) {
        messageDiv.textContent = result.message;
        messageDiv.className = "success";
        signupForm.reset();
        await fetchActivities();
      } else {
        messageDiv.textContent = result.detail || "An error occurred";
        messageDiv.className = "error";
      }
      messageDiv.classList.remove("hidden");
      setTimeout(() => { messageDiv.classList.add("hidden"); }, 5000);
    } catch (error) {
      messageDiv.textContent = "Failed to sign up. Please try again.";
      messageDiv.className = "error";
      messageDiv.classList.remove("hidden");
      console.error("Error signing up:", error);
    }
  });

  fetchActivities();
});