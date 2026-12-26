$(document).ready(function () {
  loadLanguage();
  scrollFromNavLinks();
  slideAboutFromRight();
  slideProjectsOnHover();
});

const loadLanguage = () => {
  localStorage.getItem("language") == null ? setLanguage("en") : false;
  $.ajax({
    url: "/lang/" + localStorage.getItem("language") + ".json",
    dataType: "json",
    success: (language) => {
      $("#top-link").text(language["top-link"]);
      $("#projects-link").text(language["projects-link"]);
      $("#contact-link").text(language["contact-link"]);
      $("#resume-link").text(language["resume-link"]);

      $("#top-text h1").text(language["top-head"]);
      $("#top-text h2").text(language["top-flavor"]);
      $("#top-text a").text(language["learn-more-button"]);

      $("#see-more div h1").text(language["other-projects"]);

      $("#contact h1").text(language["get-in-touch"]);

      $("#picrosso div.desc").text(language["picrosso"]);
      $("#metube div.desc").text(language["metube"]);
      $("#trading-club div.desc").text(language["nhtc"]);
      $("#recipe div.desc").text(language["recipe"]);

      $("#about h2").text(language["who-am-i"]);
      $("#about-1").text(language["about-1"]);
      $("#about-2").text(language["about-2"]);
      $("#about-3").text(language["about-3"]);
      $("#about-4").text(language["see-my-work"]);
    },
  });
};

const setLanguage = (lang) => {
  localStorage.setItem("language", lang);
  window.location.reload();
};

const openMenu = () => {
  $("nav").toggleClass("responsive");
};

const scrollFromNavLinks = () => {
  $('a[href*="#"]').on("click", function (e) {
    let div = $($(this).attr("href"));
    let topPosition =
      div[0].id === "contact"
        ? $(document).height() - $(window).height()
        : div.offset().top - 20;
    let animationDuration = topPosition > 500 ? 800 : 500;
    $("html").animate(
      {
        scrollTop: topPosition,
      },
      animationDuration,
      "swing"
    );
  });
};

const slideAboutFromRight = () => {
  $("#learn-more-button").click(() => {
    $("#about").toggleClass("show");
    $("#container").toggleClass("push-left");
    $("#container-overlay").toggleClass("activate");
    $("body").addClass("no-scroll");
  });

  $("#container-overlay").click((e) => {
    $("#about").toggleClass("show");
    $("#container").toggleClass("push-left");
    $("#container-overlay").toggleClass("activate");
    $("body").removeClass("no-scroll");
  });
};

const slideProjectsOnHover = () => {
  $("#projects").on("mouseover", "div.project", (event) => {
    let target = event.target.id;
    switch (target) {
      case "picrosso":
        $("#picrosso div").removeClass("hide");
        $("#picrosso img").removeClass("darken");
        break;
      case "metube":
        $("#picrosso").css("clip-path", "polygon(0 0, 5% 0, 25% 100%, 0 100%)");
        $("#picrosso img").addClass("darken");
        $("#picrosso div").addClass("hide");
        $("#metube div").removeClass("hide");
        $("#metube img").removeClass("darken");
        break;
      case "trading-club":
        $("#picrosso div").addClass("hide");
        $("#picrosso img").addClass("darken");
        $("#metube img").addClass("darken");
        $("#metube div").addClass("hide");
        $("#trading-club div").removeClass("hide");
        $("#trading-club img").removeClass("darken");
        $("#picrosso").css("clip-path", "polygon(0 0, 5% 0, 25% 100%, 0 100%)");
        $("#metube").css("clip-path", "polygon(0 0, 15% 0, 35% 100%, 0 100%)");
        break;
      case "recipe":
        $("#recipe div").removeClass("hide");
        $("#recipe img").removeClass("darken");
        $("#picrosso div").addClass("hide");
        $("#picrosso img").addClass("darken");
        $("#metube img").addClass("darken");
        $("#metube div").addClass("hide");
        $("#trading-club img").addClass("darken");
        $("#trading-club div").addClass("hide");
        $("#picrosso").css("clip-path", "polygon(0 0, 5% 0, 25% 100%, 0 100%)");
        $("#metube").css("clip-path", "polygon(0 0, 15% 0, 35% 100%, 0 100%)");
        $("#trading-club").css(
          "clip-path",
          "polygon(0 0, 25% 0, 45% 100%, 0 100%)"
        );
        break;
    }
  });

  $("#projects").on("mouseleave", "div.project", (event) => {
    let target = event.target.id;
    switch (target) {
      case "picrosso":
      case "metube":
        $("#metube div").addClass("hide");
        $("#metube img").addClass("darken");
        $("#picrosso div").removeClass("hide");
        $("#picrosso img").removeClass("darken");
        $("#picrosso").css(
          "clip-path",
          "polygon(0 0, 45% 0, 65% 100%, 0 100%)"
        );
        break;
      case "trading-club":
        $("#trading-club div").addClass("hide");
        $("#trading-club img").addClass("darken");
        $("#picrosso div").removeClass("hide");
        $("#picrosso img").removeClass("darken");
        $("#picrosso").css(
          "clip-path",
          "polygon(0 0, 45% 0, 65% 100%, 0 100%)"
        );
        $("#metube").css("clip-path", "polygon(0 0, 55% 0, 75% 100%, 0 100%)");
        break;
      case "recipe":
        $("#recipe div").addClass("hide");
        $("#recipe img").addClass("darken");
        $("#picrosso div").removeClass("hide");
        $("#picrosso img").removeClass("darken");
        $("#picrosso").css(
          "clip-path",
          "polygon(0 0, 45% 0, 65% 100%, 0 100%)"
        );
        $("#metube").css("clip-path", "polygon(0 0, 55% 0, 75% 100%, 0 100%)");
        $("#trading-club").css(
          "clip-path",
          "polygon(0 0, 65% 0, 85% 100%, 0 100%)"
        );
        break;
    }
  });
};
