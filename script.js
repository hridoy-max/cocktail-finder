var RANDOM_URL = "https://www.thecocktaildb.com/api/json/v1/1/random.php";
var SEARCH_URL = "https://www.thecocktaildb.com/api/json/v1/1/search.php?s=";
var LOOKUP_URL = "https://www.thecocktaildb.com/api/json/v1/1/lookup.php?i=";

var MAX_GROUP_SIZE = 7;

var myGroup = [];

var drinksColumn = document.getElementById("drinksColumn");
var searchInput = document.getElementById("searchInput");
var searchBtn = document.getElementById("searchBtn");
var groupList = document.getElementById("groupList");
var groupCount = document.getElementById("groupCount");
var groupEmpty = document.getElementById("groupEmpty");
var modalTitle = document.getElementById("modalTitle");
var modalBody = document.getElementById("modalBody");

var detailsModal = new bootstrap.Modal(document.getElementById("detailsModal"));

function loadDefaultDrink() {
  drinksColumn.innerHTML = "<p>Loading a drink...</p>";

  fetch(RANDOM_URL)
    .then(function (response) {
      return response.json();
    })
    .then(function (data) {
      showDrinks(data.drinks);
    })
    .catch(function (error) {
      console.log(error);
      drinksColumn.innerHTML =
        "<div class='not-found-box'>" +
        "<h3>Something went wrong!</h3>" +
        "<p>Failed to load drink. Please try again.</p>" +
        "</div>";
    });
}

function searchDrinks() {
  var searchWord = searchInput.value.trim();

  if (searchWord === "") {
    loadDefaultDrink();
    return;
  }

  drinksColumn.innerHTML = "<p>Searching...</p>";

  fetch(SEARCH_URL + searchWord)
    .then(function (response) {
      return response.json();
    })
    .then(function (data) {
      showDrinks(data.drinks);
    })
    .catch(function (error) {
      console.log(error);
      drinksColumn.innerHTML =
        "<div class='not-found-box'>" +
        "<h3>Search Failed</h3>" +
        "<p>Please check your internet connection.</p>" +
        "</div>";
    });
}

function showDrinks(drinks) {
  if (drinks === null || drinks.length === 0) {
    drinksColumn.innerHTML =
      "<div class='not-found-box'>" +
      "<h3>No drinks found</h3>" +
      "<p>Try searching something else, like margarita or mojito.</p>" +
      "</div>";
    return;
  }

  var htmlText = "";

  for (var i = 0; i < drinks.length; i++) {
    var drink = drinks[i];

    var shortInstructions = shortenText(drink.strInstructions, 15);

    htmlText +=
      "<div class='col'>" +
      "<div class='card drink-card border'>" +
      "<img src='" +
      drink.strDrinkThumb +
      "' class='card-img-top' alt='" +
      drink.strDrink +
      "'>" +
      "<div class='card-body d-flex flex-column'>" +
      "<h3 class='card-title'>" +
      drink.strDrink +
      "</h3>" +
      "<span class='badge bg-warning text-dark badge-category align-self-start mb-2'>" +
      (drink.strCategory || "Uncategorized") +
      "</span>" +
      "<p class='card-text instructions flex-grow-1'>" +
      shortInstructions +
      "</p>" +
      "<div class='d-flex gap-2 mt-2'>" +
      "<button class='btn btn-warning btn-sm flex-fill' onclick=\"addToGroup('" +
      drink.idDrink +
      "', '" +
      drink.strDrink.replace(/'/g, "") +
      "')\">" +
      "Add to Group" +
      "</button>" +
      "<button class='btn btn-outline-light btn-sm flex-fill' onclick=\"showDetails('" +
      drink.idDrink +
      "')\">" +
      "Details" +
      "</button>" +
      "</div>" +
      "</div>" +
      "</div>" +
      "</div>";
  }

  drinksColumn.innerHTML = htmlText;
}

function shortenText(text, wordLimit) {
  if (!text) return "No instructions available.";

  var words = text.split(" ");

  if (words.length <= wordLimit) {
    return text;
  }

  return words.slice(0, wordLimit).join(" ") + "...";
}

function addToGroup(id, name) {
  if (myGroup.length >= MAX_GROUP_SIZE) {
    alert("You can not add more than 7 drinks to a group!");
    return;
  }

  for (var i = 0; i < myGroup.length; i++) {
    if (myGroup[i].id === id) {
      return;
    }
  }

  myGroup.push({
    id: id,
    name: name,
  });

  showGroup();
}

function removeFromGroup(id) {
  var newGroup = [];

  for (var i = 0; i < myGroup.length; i++) {
    if (myGroup[i].id !== id) {
      newGroup.push(myGroup[i]);
    }
  }

  myGroup = newGroup;

  showGroup();
}

function showGroup() {
  groupCount.textContent = myGroup.length;

  if (myGroup.length === 0) {
    groupList.innerHTML = "";
    groupEmpty.style.display = "block";
    return;
  }

  groupEmpty.style.display = "none";

  var htmlText = "";

  for (var i = 0; i < myGroup.length; i++) {
    var drink = myGroup[i];

    htmlText +=
      "<li class='list-group-item'>" +
      "<span>" +
      (i + 1) +
      ". " +
      drink.name +
      "</span>" +
      "<button class='btn btn-sm btn-outline-danger' onclick=\"removeFromGroup('" +
      drink.id +
      "')\">x</button>" +
      "</li>";
  }

  groupList.innerHTML = htmlText;
}

function showDetails(id) {
  modalTitle.textContent = "Loading...";
  modalBody.innerHTML = "<p>Loading details...</p>";
  detailsModal.show();

  fetch(LOOKUP_URL + id)
    .then(function (response) {
      return response.json();
    })
    .then(function (data) {
      var drink = data.drinks[0];

      var ingredientsList = "";

      for (var i = 1; i <= 15; i++) {
        var ingredient = drink["strIngredient" + i];
        var measure = drink["strMeasure" + i];

        if (ingredient) {
          if (ingredientsList !== "") {
            ingredientsList += ", ";
          }

          if (measure) {
            ingredientsList += measure + " ";
          }

          ingredientsList += ingredient;
        }
      }

      modalTitle.textContent = drink.strDrink;

      modalBody.innerHTML =
        "<img src='" +
        drink.strDrinkThumb +
        "' alt='" +
        drink.strDrink +
        "'>" +
        "<p><b>Category:</b> " +
        drink.strCategory +
        "</p>" +
        "<p><b>Glass:</b> " +
        drink.strGlass +
        "</p>" +
        "<p><b>Alcoholic:</b> " +
        drink.strAlcoholic +
        "</p>" +
        "<p><b>Ingredients:</b> " +
        ingredientsList +
        "</p>" +
        "<p><b>Instructions:</b> " +
        drink.strInstructions +
        "</p>";
    })
    .catch(function (error) {
      console.log(error);

      modalTitle.textContent = "Error";
      modalBody.innerHTML =
        "<p>Failed to load drink details. Please try again.</p>";
    });
}

searchBtn.addEventListener("click", searchDrinks);

searchInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    searchDrinks();
  }
});

loadDefaultDrink();
showGroup();