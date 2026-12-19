
const optimize = (url) =>
  url.replace("/image/upload/", "/image/upload/f_auto,q_auto/");

const cloudinaryImages = {
  home: {
    abs: optimize("https://res.cloudinary.com/zn3buhgr/image/upload/v1796836582/zengym/home/6abs_vfyghx.jpg"),
    cardio: optimize("https://res.cloudinary.com/zn3buhgr/image/upload/v1796836583/zengym/home/cardio_h1cthd.jpg"),
    galleryFitness: optimize("https://res.cloudinary.com/zn3buhgr/image/upload/v1796836584/zengym/home/gallery-fitness_wm736a.jpg"),
    galleryTraining: optimize("https://res.cloudinary.com/zn3buhgr/image/upload/v1796836585/zengym/home/gallery-training_mr2yew.jpg"),
    galleryWorkout: optimize("https://res.cloudinary.com/zn3buhgr/image/upload/v1796836586/zengym/home/gallery-workout_hqyx4e.jpg"),
    galleryYoga: optimize("https://res.cloudinary.com/zn3buhgr/image/upload/v1796836587/zengym/home/gallery-yoga_gr2z5r.jpg"),
    groupTraining: optimize("https://res.cloudinary.com/zn3buhgr/image/upload/v1796836588/zengym/home/group-training_zcank7.jpg"),
    hello: optimize("https://res.cloudinary.com/zn3buhgr/image/upload/v1796836589/zengym/home/hello_ic7xvt.jpg"),
    hero: optimize("https://res.cloudinary.com/zn3buhgr/image/upload/v1796836590/zengym/home/hero-gym_izxgad.jpg"),
    image: optimize("https://res.cloudinary.com/zn3buhgr/image/upload/v1797054002/doumble.jpg"),
    love: optimize("https://res.cloudinary.com/zn3buhgr/image/upload/v1796836593/zengym/home/love_e1hc2j.jpg"),
    personalTraining: optimize("https://res.cloudinary.com/zn3buhgr/image/upload/v1796836594/zengym/home/personal-training_ydh7vp.jpg"),
    workout: optimize("https://res.cloudinary.com/zn3buhgr/image/upload/v1796836595/zengym/home/workout_fmi5lq.jpg"),
  },

  captcha : {
    background : optimize("https://res.cloudinary.com/zn3buhgr/image/upload/v1797674119/cb.jpg")
  },

  programs: {
    boxing: optimize("https://res.cloudinary.com/zn3buhgr/image/upload/v1796836770/zengym/programs/boxing_eqpern.jpg"),
    crossfit: optimize("https://res.cloudinary.com/zn3buhgr/image/upload/v1796836771/zengym/programs/crossfit_b35gnw.jpg"),
    hiit: optimize("https://res.cloudinary.com/zn3buhgr/image/upload/v1796836772/zengym/programs/hiit_rossyq.jpg"),
    strength: optimize("https://res.cloudinary.com/zn3buhgr/image/upload/v1796836773/zengym/programs/strength_hcfz36.jpg"),
    yoga: optimize("https://res.cloudinary.com/zn3buhgr/image/upload/v1796836774/zengym/programs/yoga_pciznf.jpg"),
  },

  
trainers: {
  trainer1: optimize("https://res.cloudinary.com/zn3buhgr/image/upload/v1796836858/zengym/trainers/1_hvfif0.jpg"),
  trainer2: optimize("https://res.cloudinary.com/zn3buhgr/image/upload/v1796836859/zengym/trainers/2_bwgujt.jpg"),
  trainer3: optimize("https://res.cloudinary.com/zn3buhgr/image/upload/v1796836863/zengym/trainers/3_khchgp.jpg"),
  trainer4: optimize("https://res.cloudinary.com/zn3buhgr/image/upload/v1796836864/zengym/trainers/4_w7yh8g.jpg"),

  trainer5: optimize("https://res.cloudinary.com/zn3buhgr/image/upload/v1797614397/workout_and_fitness.jpg"),
  trainer6: optimize("https://res.cloudinary.com/zn3buhgr/image/upload/v1797614451/GYM_Coach.jpg"),
  trainer7: optimize("https://res.cloudinary.com/zn3buhgr/image/upload/v1797614354/download.jpg"),
  trainer8: optimize("https://res.cloudinary.com/zn3buhgr/image/upload/v1797614332/Overcoming_Obscurity__Why_It_s_the_Most_Dangerous_Threat_to_Your_Gym_Business_https___www_fmconsulting.net_..._overcoming-obscurity...jpg"),
  trainer9: optimize("https://res.cloudinary.com/zn3buhgr/image/upload/v1797614287/Energize_Your_Morning___%EF%B8%8F_High-Knee_Workout_Routine_FitnessMotivation_AtHomeFitness.jpg"),
  trainer10: optimize("https://res.cloudinary.com/zn3buhgr/image/upload/v1797614265/Allow_me_to_reintroduce_myself___Welcome_to_the_absolute_experience_of_ItssLillian_Fitness__Where_we_take_every_day_living_put_it_in_the_gym_and_turn_your.jpg"),
},


  about: {
    gym: optimize("https://res.cloudinary.com/zn3buhgr/image/upload/v1796837224/zengym/about/Gym_tcsap2.jpg"),
    image: optimize("https://res.cloudinary.com/zn3buhgr/image/upload/v1796837227/zengym/about/image_ydylry.png"),
    signup: optimize("https://res.cloudinary.com/zn3buhgr/image/upload/v1796837228/zengym/about/signup-gym_egua4b.jpg"),
    unisex: optimize("https://res.cloudinary.com/zn3buhgr/image/upload/v1796837229/zengym/about/unisex_qntb1x.jpg"),
  },
};

export default cloudinaryImages;
