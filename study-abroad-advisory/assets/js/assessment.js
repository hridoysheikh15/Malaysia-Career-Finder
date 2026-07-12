/* ==========================================================================
   STUDY ABROAD ADVISORY — ASSESSMENT ENGINE
   Self-contained module. Reads from `assessmentData` (easy to swap for an
   API response later) and drives the whole multi-step MCQ experience.
   ========================================================================== */

(function ($) {
  'use strict';

  /* ------------------------------------------------------------------ *
   * 1. DATA — RIASEC (Holland Code) model
   * 6 categories x 5 questions, every question sharing the same 5-point
   * Likert scale (5=Strongly Agree … 1=Strongly Disagree). Swap this
   * array for an API response with the same shape and nothing else
   * needs to change.
   * ------------------------------------------------------------------ */
  var likertOptions = [
    { text: 'Strongly Agree', score: 5 },
    { text: 'Agree', score: 4 },
    { text: 'Neutral', score: 3 },
    { text: 'Disagree', score: 2 },
    { text: 'Strongly Disagree', score: 1 }
  ];

  function likertQuestion(text) {
    return { type: 'radio', text: text, options: likertOptions };
  }

  var assessmentData = [
    {
      id: 'realistic',
      name: 'Realistic',
      icon: 'ri-tools-line',
      questions: [
        likertQuestion('I enjoy fixing machines or equipment.'),
        likertQuestion('I like working outdoors.'),
        likertQuestion('I enjoy building or assembling things.'),
        likertQuestion('I like practical work more than office work.'),
        likertQuestion('I enjoy operating tools or machinery.')
      ]
    },
    {
      id: 'investigative',
      name: 'Investigative',
      icon: 'ri-flask-line',
      questions: [
        likertQuestion('I enjoy solving difficult problems.'),
        likertQuestion('Science is one of my favourite subjects.'),
        likertQuestion('I enjoy researching how things work.'),
        likertQuestion('I enjoy mathematics.'),
        likertQuestion('I like analysing information before making decisions.')
      ]
    },
    {
      id: 'artistic',
      name: 'Artistic',
      icon: 'ri-palette-line',
      questions: [
        likertQuestion('I enjoy drawing, designing or creating.'),
        likertQuestion('I enjoy music, photography or videos.'),
        likertQuestion('I enjoy writing stories or content.'),
        likertQuestion('I like expressing my ideas creatively.'),
        likertQuestion('I enjoy thinking outside the box.')
      ]
    },
    {
      id: 'social',
      name: 'Social',
      icon: 'ri-team-line',
      questions: [
        likertQuestion('I enjoy helping people solve problems.'),
        likertQuestion('I enjoy teaching others.'),
        likertQuestion('I like working in teams.'),
        likertQuestion('People often ask me for advice.'),
        likertQuestion('I enjoy making people feel comfortable.')
      ]
    },
    {
      id: 'enterprising',
      name: 'Enterprising',
      icon: 'ri-rocket-2-line',
      questions: [
        likertQuestion('I enjoy leading a group.'),
        likertQuestion('I like persuading people.'),
        likertQuestion('I enjoy starting new projects.'),
        likertQuestion('I enjoy making business decisions.'),
        likertQuestion('I like taking calculated risks.')
      ]
    },
    {
      id: 'conventional',
      name: 'Conventional',
      icon: 'ri-file-list-3-line',
      questions: [
        likertQuestion('I like organizing documents.'),
        likertQuestion('I enjoy following procedures.'),
        likertQuestion('I pay attention to details.'),
        likertQuestion('I enjoy working with numbers.'),
        likertQuestion('I like planning schedules.')
      ]
    }
  ];

  /* ------------------------------------------------------------------ *
   * 1b. RESULTS MAPPING
   * Personality type label/description, suitable careers, and
   * recommended study fields, keyed by category id. Used to build the
   * results panel's recommendation section once scoring is complete.
   * ------------------------------------------------------------------ */
  var resultsMapping = {
    realistic: {
      label: 'The Realistic — Doer',
      description: 'Practical and hands-on, you learn best by doing and enjoy working with tools, machines, or the outdoors.',
      careers: ['Aircraft Maintenance Engineer', 'Mechanical Engineer', 'Civil Engineer', 'Electrical Engineer', 'Automotive Engineer', 'Construction Manager', 'Technician', 'Pilot', 'Surveyor'],
      studyFields: ['Aircraft Maintenance Engineering', 'Mechanical Engineering', 'Civil Engineering', 'Electrical Engineering', 'Mechatronics', 'Aviation', 'Automotive Engineering']
    },
    investigative: {
      label: 'The Investigative — Thinker',
      description: 'Analytical and curious, you enjoy solving problems, researching, and understanding how things work.',
      careers: ['Doctor', 'Pharmacist', 'Biomedical Scientist', 'Software Engineer', 'Cybersecurity Specialist', 'Data Scientist', 'Environmental Scientist', 'Research Scientist', 'AI Engineer'],
      studyFields: ['Medicine', 'Pharmacy', 'Biomedical Science', 'Computer Science', 'Cybersecurity', 'Artificial Intelligence', 'Environmental Science', 'Biotechnology', 'Data Science']
    },
    artistic: {
      label: 'The Artistic — Creator',
      description: 'Creative and expressive, you thrive when designing, writing, or bringing original ideas to life.',
      careers: ['Graphic Designer', 'Interior Designer', 'Fashion Designer', 'Animator', 'Photographer', 'Film Producer', 'UI/UX Designer', 'Architect', 'Digital Content Creator'],
      studyFields: ['Graphic Design', 'Multimedia', 'Animation', 'Architecture', 'Interior Design', 'Fashion Design', 'Digital Media', 'Film Production']
    },
    social: {
      label: 'The Social — Helper',
      description: 'People-focused and supportive, you enjoy helping, teaching, and connecting with others.',
      careers: ['Teacher', 'Nurse', 'Counsellor', 'Social Worker', 'Psychologist', 'Human Resource Manager', 'Healthcare Professional', 'Lecturer'],
      studyFields: ['Nursing', 'Education', 'Psychology', 'Human Resource Management', 'Social Work', 'Public Health', 'Early Childhood Education']
    },
    enterprising: {
      label: 'The Enterprising — Persuader',
      description: "Confident and persuasive, you're drawn to leadership, business, and taking initiative.",
      careers: ['Entrepreneur', 'Marketing Manager', 'CEO', 'Business Consultant', 'Financial Advisor', 'Sales Director', 'Hotel Manager', 'Project Manager'],
      studyFields: ['Business Administration', 'MBA', 'Marketing', 'Finance', 'Entrepreneurship', 'International Business', 'Hospitality Management']
    },
    conventional: {
      label: 'The Conventional — Organizer',
      description: 'Organized and detail-oriented, you excel at structure, planning, and working with data.',
      careers: ['Accountant', 'Auditor', 'Banker', 'Office Manager', 'Supply Chain Executive', 'Logistics Manager', 'Compliance Officer', 'Administrative Executive'],
      studyFields: ['Accounting', 'Finance', 'Banking', 'Logistics', 'Supply Chain Management', 'Business Administration', 'Economics']
    }
  };

  /* ------------------------------------------------------------------ *
   * 2. STATE
   * `answers[categoryIndex][questionIndex]` holds the selected option
   * index, or null if unanswered/skipped. `visited` tracks which
   * questions have been passed through, independent of whether they
   * were answered — this is what drives progress bars.
   * ------------------------------------------------------------------ */
  var state = {
    currentCategoryIndex: 0,
    currentQuestionIndex: 0,
    answers: assessmentData.map(function (cat) {
      return cat.questions.map(function () { return null; });
    }),
    visited: assessmentData.map(function (cat) {
      return cat.questions.map(function () { return false; });
    }),
    startTime: null,
    finished: false
  };

  var totalCategories = assessmentData.length;
  var totalQuestions = assessmentData.reduce(function (sum, cat) { return sum + cat.questions.length; }, 0);

  var completeModal = null;
  var autoAdvanceTimer = null;
  var AUTO_ADVANCE_DELAY = 450; // ms — long enough to see the pick highlight, short enough to feel instant

  /* ------------------------------------------------------------------ *
   * 3. REUSABLE SCORING HELPERS
   * Kept separate from click handlers so the scoring rules can change
   * in one place without touching navigation/rendering code.
   * ------------------------------------------------------------------ */
  function getQuestionMaxScore(question) {
    return question.options.reduce(function (max, opt) { return Math.max(max, opt.score); }, 0);
  }

  function getAnsweredCount() {
    var count = 0;
    state.answers.forEach(function (catAnswers) {
      catAnswers.forEach(function (a) { if (a !== null) count++; });
    });
    return count;
  }

  function getVisitedCount() {
    var count = 0;
    state.visited.forEach(function (catVisited) {
      catVisited.forEach(function (v) { if (v) count++; });
    });
    return count;
  }

  function calculateCategoryScore(categoryIndex) {
    var category = assessmentData[categoryIndex];
    var earned = 0;
    var max = 0;
    category.questions.forEach(function (q, qIndex) {
      max += getQuestionMaxScore(q);
      var answerIndex = state.answers[categoryIndex][qIndex];
      if (answerIndex !== null) {
        earned += q.options[answerIndex].score;
      }
    });
    var percentage = max > 0 ? Math.round((earned / max) * 100) : 0;
    return { earned: earned, max: max, percentage: percentage, name: category.name, id: category.id };
  }

  function calculateOverallScore() {
    var totals = assessmentData.map(function (cat, i) { return calculateCategoryScore(i); });
    var earned = totals.reduce(function (sum, t) { return sum + t.earned; }, 0);
    var max = totals.reduce(function (sum, t) { return sum + t.max; }, 0);
    var percentage = max > 0 ? Math.round((earned / max) * 100) : 0;
    return { earned: earned, max: max, percentage: percentage, byCategory: totals };
  }

  function getPerformanceLevel(percentage) {
    if (percentage >= 85) return { label: 'Exceptional Fit', desc: 'Your answers point to strong, consistent alignment across almost every category.' };
    if (percentage >= 70) return { label: 'Strong Fit', desc: 'A clear, confident pattern showed up across most categories.' };
    if (percentage >= 50) return { label: 'Developing Fit', desc: "You're finding your footing — a few categories stand out more than others." };
    return { label: 'Early Stage', desc: "You're just getting started — that's exactly what this assessment is for." };
  }

  function isCategoryComplete(categoryIndex) {
    return state.visited[categoryIndex].every(function (v) { return v; });
  }

  function isCategoryUnlocked(categoryIndex) {
    if (categoryIndex <= state.currentCategoryIndex) return true;
    return isCategoryComplete(categoryIndex);
  }

  function formatElapsed(ms) {
    var totalSeconds = Math.floor(ms / 1000);
    var minutes = Math.floor(totalSeconds / 60);
    var seconds = totalSeconds % 60;
    return minutes + ':' + (seconds < 10 ? '0' : '') + seconds;
  }

  /* ------------------------------------------------------------------ *
   * 4. RENDERING
   * ------------------------------------------------------------------ */
  function renderSidebar() {
    var $list = $('#categoryList');
    var html = '';

    assessmentData.forEach(function (category, index) {
      var unlocked = isCategoryUnlocked(index);
      var completed = isCategoryComplete(index);
      var active = index === state.currentCategoryIndex;
      var answeredInCat = state.visited[index].filter(function (v) { return v; }).length;

      var classes = ['category-item'];
      if (unlocked) classes.push('is-unlocked');
      if (active) classes.push('is-active');
      if (completed) classes.push('is-completed');
      if (!unlocked) classes.push('is-locked');

      html += '' +
        '<li>' +
          '<div class="' + classes.join(' ') + '" ' +
               'data-category-index="' + index + '" ' +
               'role="button" ' +
               'tabindex="' + (unlocked ? '0' : '-1') + '" ' +
               'aria-current="' + (active ? 'step' : 'false') + '" ' +
               'aria-disabled="' + (!unlocked) + '">' +
            '<span class="cat-icon"><i class="' + category.icon + '"></i></span>' +
            '<span class="cat-body">' +
              '<p class="cat-name">' + category.name + '</p>' +
              '<p class="cat-meta">' + answeredInCat + ' / ' + category.questions.length + ' questions</p>' +
            '</span>' +
            '<span class="cat-check"><i class="ri-check-line"></i></span>' +
          '</div>' +
        '</li>';
    });

    $list.html(html);
  }

  function renderQuestion() {
    var category = assessmentData[state.currentCategoryIndex];
    var question = category.questions[state.currentQuestionIndex];
    var selected = state.answers[state.currentCategoryIndex][state.currentQuestionIndex];

    $('#questionCategoryIcon').attr('class', category.icon);
    $('#questionCategoryName').text(category.name);
    $('#questionNumberChip').text('Question ' + (state.currentQuestionIndex + 1) + ' of ' + category.questions.length);
    $('#questionText').text(question.text);

    var optionsHtml = '';
    question.options.forEach(function (option, optIndex) {
      var isSelected = selected === optIndex;
      optionsHtml += '' +
        '<label class="answer-option' + (isSelected ? ' is-selected' : '') + '" data-option-index="' + optIndex + '">' +
          '<input type="radio" name="question-' + state.currentCategoryIndex + '-' + state.currentQuestionIndex + '" ' +
                 'value="' + optIndex + '" ' + (isSelected ? 'checked' : '') + '>' +
          '<span class="answer-radio-visual" aria-hidden="true"></span>' +
          '<span class="answer-option-text">' + option.text + '</span>' +
        '</label>';
    });
    $('#answerOptions').html(optionsHtml);

    // Nav button states
    var isFirstQuestionOverall = state.currentCategoryIndex === 0 && state.currentQuestionIndex === 0;
    $('#prevBtn').prop('disabled', isFirstQuestionOverall);
    $('#nextBtn').prop('disabled', selected === null);

    var isLastQuestionOverall =
      state.currentCategoryIndex === totalCategories - 1 &&
      state.currentQuestionIndex === category.questions.length - 1;
    $('#nextBtn').html(isLastQuestionOverall
      ? 'Finish <i class="ri-flag-2-line"></i>'
      : 'Next <i class="ri-arrow-right-line"></i>');

    // Mark this question as visited (drives progress bars regardless of answer/skip)
    state.visited[state.currentCategoryIndex][state.currentQuestionIndex] = true;

    updateProgress();
    renderSidebar();

    if (typeof AOS !== 'undefined') {
      $('#questionCard').attr('data-aos', 'fade-up').removeClass('aos-animate');
      setTimeout(function () { AOS.refreshHard && AOS.refreshHard(); }, 0);
    }
  }

  function updateProgress() {
    var category = assessmentData[state.currentCategoryIndex];
    var visitedCount = getVisitedCount();
    var overallPercent = Math.round((visitedCount / totalQuestions) * 100);

    // Sticky strip
    $('#categoryStepLabel').text('Category ' + (state.currentCategoryIndex + 1) + ' of ' + totalCategories);
    $('#questionStepLabel').text('Question ' + (state.currentQuestionIndex + 1) + ' of ' + category.questions.length);

    var overallQuestionNumber = assessmentData
      .slice(0, state.currentCategoryIndex)
      .reduce(function (sum, cat) { return sum + cat.questions.length; }, 0) + state.currentQuestionIndex + 1;
    $('#overallStepLabel').text('Overall ' + overallQuestionNumber + ' of ' + totalQuestions);

    $('#stripProgressFill').css('width', overallPercent + '%');
    $('#stripProgressTrack').attr('aria-valuenow', overallPercent);
    $('#stripProgressPercent').text(overallPercent + '%');

    // Sidebar ring (circumference for r=34 is ~213.6)
    var ringCircumference = 213.6;
    $('#sidebarRing')[0].style.strokeDashoffset = (ringCircumference - (ringCircumference * overallPercent) / 100);
    $('#sidebarRingValue').text(overallPercent + '%');
    $('#sidebarRingSub').text(visitedCount + ' of ' + totalQuestions + ' questions');
  }

  /* ------------------------------------------------------------------ *
   * 5. NAVIGATION
   * ------------------------------------------------------------------ */
  function selectOption(optIndex) {
    state.answers[state.currentCategoryIndex][state.currentQuestionIndex] = optIndex;
    state.visited[state.currentCategoryIndex][state.currentQuestionIndex] = true;

    $('#answerOptions .answer-option').removeClass('is-selected').each(function () {
      $(this).find('input[type="radio"]').prop('checked', false);
    });
    var $chosen = $('#answerOptions .answer-option[data-option-index="' + optIndex + '"]');
    $chosen.addClass('is-selected');
    $chosen.find('input[type="radio"]').prop('checked', true);

    $('#nextBtn').prop('disabled', false);
    updateProgress();
    renderSidebar();

    // Auto-advance to the next question once the pick is visibly registered.
    // Clicking a different option before the timer fires simply resets it.
    clearAutoAdvance();
    autoAdvanceTimer = setTimeout(function () {
      autoAdvanceTimer = null;
      advance();
    }, AUTO_ADVANCE_DELAY);
  }

  function clearAutoAdvance() {
    if (autoAdvanceTimer) {
      clearTimeout(autoAdvanceTimer);
      autoAdvanceTimer = null;
    }
  }

  function goToCategory(categoryIndex, questionIndex) {
    if (!isCategoryUnlocked(categoryIndex)) return;
    clearAutoAdvance();
    state.currentCategoryIndex = categoryIndex;
    state.currentQuestionIndex = typeof questionIndex === 'number' ? questionIndex : firstUnansweredIndex(categoryIndex);
    renderQuestion();

    var offcanvasEl = document.getElementById('categoryOffcanvas');
    var instance = offcanvasEl && bootstrap.Offcanvas.getInstance(offcanvasEl);
    if (instance) instance.hide();
  }

  function firstUnansweredIndex(categoryIndex) {
    var visited = state.visited[categoryIndex];
    for (var i = 0; i < visited.length; i++) {
      if (!visited[i]) return i;
    }
    return 0;
  }

  function goPrev() {
    clearAutoAdvance();
    if (state.currentQuestionIndex > 0) {
      state.currentQuestionIndex--;
      renderQuestion();
    } else if (state.currentCategoryIndex > 0) {
      state.currentCategoryIndex--;
      state.currentQuestionIndex = assessmentData[state.currentCategoryIndex].questions.length - 1;
      renderQuestion();
    }
  }

  function goNext() {
    var selected = state.answers[state.currentCategoryIndex][state.currentQuestionIndex];
    if (selected === null) {
      $('#questionCard').addClass('is-shaking');
      setTimeout(function () { $('#questionCard').removeClass('is-shaking'); }, 400);
      return;
    }
    clearAutoAdvance();
    advance();
  }

  function skipQuestion() {
    clearAutoAdvance();
    state.visited[state.currentCategoryIndex][state.currentQuestionIndex] = true;
    advance();
  }

  function advance() {
    clearAutoAdvance();
    var category = assessmentData[state.currentCategoryIndex];
    var isLastQuestionInCategory = state.currentQuestionIndex === category.questions.length - 1;

    if (!isLastQuestionInCategory) {
      state.currentQuestionIndex++;
      renderQuestion();
      return;
    }

    var isLastCategory = state.currentCategoryIndex === totalCategories - 1;
    if (isLastCategory) {
      finishAssessment();
      return;
    }

    // Move to the next category with a brief loading transition
    var nextCategory = assessmentData[state.currentCategoryIndex + 1];
    showTransition(nextCategory.name, function () {
      state.currentCategoryIndex++;
      state.currentQuestionIndex = 0;
      renderQuestion();
    });
  }

  function showTransition(nextCategoryName, callback) {
    $('#transitionText').text('Loading ' + nextCategoryName + '…');
    $('#questionCard').addClass('d-none');
    $('#transitionOverlay').addClass('is-visible');
    setTimeout(function () {
      $('#transitionOverlay').removeClass('is-visible');
      $('#questionCard').removeClass('d-none');
      callback();
    }, 700);
  }

  /* ------------------------------------------------------------------ *
   * 6. COMPLETION + RESULTS
   * ------------------------------------------------------------------ */
  function finishAssessment() {
    state.finished = true;
    var results = calculateOverallScore();
    var elapsed = state.startTime ? Date.now() - state.startTime : 0;
    var completedCategories = assessmentData.filter(function (c, i) { return isCategoryComplete(i); }).length;

    $('#modalScore').text(results.earned);
    $('#modalMaxScore').text(results.max);
    $('#modalPercent').text(results.percentage + '%');
    $('#modalAnswered').text(getAnsweredCount());
    $('#modalCategories').text(completedCategories + '/' + totalCategories);
    $('#modalTime').text(formatElapsed(elapsed));

    renderResults(results, elapsed, completedCategories);

    if (!completeModal) {
      completeModal = new bootstrap.Modal(document.getElementById('completeModal'));
    }
    completeModal.show();
  }

  function renderResults(results, elapsed, completedCategories) {
    var level = getPerformanceLevel(results.percentage);

    $('#resultsLevel').text(level.label);
    $('#resultsLevelDesc').text(level.desc);
    $('#rsScore').text(results.earned);
    $('#rsMaxScore').text(results.max);
    $('#rsAnswered').text(getAnsweredCount());
    $('#rsCategories').text(completedCategories + '/' + totalCategories);
    $('#resultsRingValue').text(results.percentage + '%');

    var ringCircumference = 377; // 2 * PI * 60
    $('#resultsRing')[0].style.strokeDashoffset = (ringCircumference - (ringCircumference * results.percentage) / 100);

    // Category breakdown bars
    var sorted = results.byCategory.slice().sort(function (a, b) { return b.percentage - a.percentage; });
    var breakdownHtml = '';
    results.byCategory.forEach(function (cat) {
      breakdownHtml += '' +
        '<div class="category-bar-row">' +
          '<div class="category-bar-head"><span>' + cat.name + '</span><span>' + cat.percentage + '%</span></div>' +
          '<div class="category-bar-track"><div class="category-bar-fill" style="width:' + cat.percentage + '%"></div></div>' +
        '</div>';
    });
    $('#categoryBreakdown').html(breakdownHtml);

    // Strengths / growth areas (top 2 / bottom 2)
    var strengths = sorted.slice(0, 2);
    var growth = sorted.slice(-2).reverse();

    $('#strengthList').html(strengths.map(function (c) {
      return '<li><span>' + c.name + '</span><span>' + c.percentage + '%</span></li>';
    }).join(''));

    $('#growthList').html(growth.map(function (c) {
      return '<li><span>' + c.name + '</span><span>' + c.percentage + '%</span></li>';
    }).join(''));

    // Personality type + suitable careers / study fields, driven by the
    // highest-scoring category (developer logic: highest score wins;
    // the breakdown above already surfaces the top 3 visually).
    var topCategory = sorted[0];
    var mapping = topCategory ? resultsMapping[topCategory.id] : null;

    if (mapping) {
      $('#resultsPersonaType').text(mapping.label);
      $('#resultsPersonaDesc').text(mapping.description);
      $('#resultsCareerList').html(mapping.careers.map(function (c) {
        return '<span class="chip">' + c + '</span>';
      }).join(''));
      $('#resultsStudyFieldList').html(mapping.studyFields.map(function (f) {
        return '<span class="chip">' + f + '</span>';
      }).join(''));
    }
  }

  function revealResultsPanel() {
    $('#questionCard').addClass('d-none');
    $('#transitionOverlay').removeClass('is-visible');
    $('#resultsPanel').removeClass('d-none');
    if (typeof AOS !== 'undefined') AOS.refresh();

    $('html, body').animate({
      scrollTop: $('#resultsPanel').offset().top - 100
    }, 500);
  }

  function retakeAssessment() {
    clearAutoAdvance();
    state.currentCategoryIndex = 0;
    state.currentQuestionIndex = 0;
    state.answers = assessmentData.map(function (cat) { return cat.questions.map(function () { return null; }); });
    state.visited = assessmentData.map(function (cat) { return cat.questions.map(function () { return false; }); });
    state.startTime = Date.now();
    state.finished = false;

    $('#resultsPanel').addClass('d-none');
    $('#questionCard').removeClass('d-none');
    renderQuestion();

    $('html, body').animate({ scrollTop: $('#assessmentApp').offset().top - 90 }, 500);
  }

  /* ------------------------------------------------------------------ *
   * 7. EVENT BINDING (delegated — survives re-rendered markup)
   * ------------------------------------------------------------------ */
  function bindEvents() {
    // Answer selection + ripple
    $('#answerOptions').on('click', '.answer-option', function (e) {
      var $option = $(this);
      var optIndex = parseInt($option.attr('data-option-index'), 10);

      var offset = $option.offset();
      var x = e.pageX - offset.left;
      var y = e.pageY - offset.top;
      var $ripple = $('<span class="option-ripple"></span>').css({ left: x, top: y, width: 12, height: 12 });
      $option.append($ripple);
      setTimeout(function () { $ripple.remove(); }, 650);

      selectOption(optIndex);
    });

    // Keyboard support for the custom radio cards
    $('#answerOptions').on('keydown', '.answer-option', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        $(this).trigger('click');
      }
    });

    $('#prevBtn').on('click', goPrev);
    $('#nextBtn').on('click', goNext);
    $('#skipBtn').on('click', skipQuestion);

    // Sidebar category navigation (event delegation — list is re-rendered often)
    $('#categoryList').on('click', '.category-item.is-unlocked', function () {
      var index = parseInt($(this).attr('data-category-index'), 10);
      goToCategory(index);
    });
    $('#categoryList').on('keydown', '.category-item.is-unlocked', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        $(this).trigger('click');
      }
    });

    $('#viewResultsBtn').on('click', revealResultsPanel);
    $('#retakeBtnModal').on('click', retakeAssessment);
    $('#retakeBtnPanel').on('click', retakeAssessment);

    // Animate.css entrance for the modal dialog
    var modalEl = document.getElementById('completeModal');
    modalEl.addEventListener('show.bs.modal', function () {
      $(modalEl).find('.modal-dialog').addClass('animate__animated animate__zoomIn');
    });

    // "Book a FREE Career Counselling Session" CTA form
    var ctaForm = document.getElementById('careerCounsellingForm');
    if (ctaForm) {
      ctaForm.addEventListener('submit', function (e) {
        e.preventDefault();
        e.stopPropagation();

        if (!ctaForm.checkValidity()) {
          ctaForm.classList.add('was-validated');
          return;
        }

        ctaForm.classList.add('was-validated');

        // Simulate a successful booking request (wire up to a backend/CRM here)
        var $ctaSuccess = $('#ctaFormSuccess');
        $ctaSuccess.addClass('is-visible animate__fadeInUp');
        ctaForm.reset();
        ctaForm.classList.remove('was-validated');

        setTimeout(function () {
          $ctaSuccess.removeClass('is-visible animate__fadeInUp');
        }, 6000);
      });
    }
  }

  /* ------------------------------------------------------------------ *
   * 8. INIT
   * ------------------------------------------------------------------ */
  function init() {
    state.startTime = Date.now();
    bindEvents();
    renderQuestion();
  }

  $(init);

})(jQuery);
