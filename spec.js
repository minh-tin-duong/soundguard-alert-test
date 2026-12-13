// Made by tools/build.py from ../common/alert_test_spec.json. Do not edit.
window.ALERT_TEST_SPEC = {
 "about": "The one design all three platforms (1_iPhone_app, 2_web_app, 3_qualtrics) follow. Read with README_Alert_Test.md. The schedule algorithm is SoundGuard's own (03_SoundGuard_Research/Shared/StudyShared.swift, StudySchedule.make). Since Dec 2, 2026 (Jake): 5 practice alerts, one of each format in a fixed order and named on screen, then 50 test alerts (10 per format) in random order, with a short break after every 10; the 10 Williams orders are no longer used.",
 "names": {
  "study_title": "Effects of Alert Format on Recognizing Construction Warning Alarms on a Smartwatch: Accuracy and Response Time",
  "test_name": {
   "en": "Alert Recognition Test",
   "vi": "Bài kiểm tra nhận biết cảnh báo",
   "zh": "警报识别测试",
   "es": "Prueba de reconocimiento de alertas"
  },
  "app_name": "SoundGuard Alert Test",
  "bundle_id": "com.hccis.SoundGuardAlertTest",
  "icloud_container": "iCloud.com.hccis.SoundGuardAlertTest"
 },
 "languages": [
  "en",
  "vi",
  "zh",
  "es"
 ],
 "formats": [
  {
   "raw": "text",
   "screen": "text",
   "voice": false,
   "answer_at_once": true,
   "label": {
    "en": "Text",
    "vi": "Chữ",
    "zh": "文字",
    "es": "Texto"
   }
  },
  {
   "raw": "pictogram",
   "screen": "pictogram",
   "voice": false,
   "answer_at_once": true,
   "label": {
    "en": "Pictogram",
    "vi": "Hình biểu tượng",
    "zh": "图形符号",
    "es": "Pictograma"
   }
  },
  {
   "raw": "voice",
   "screen": "speaker_symbol",
   "voice": true,
   "answer_at_once": false,
   "label": {
    "en": "Voice",
    "vi": "Giọng nói",
    "zh": "语音",
    "es": "Voz"
   }
  },
  {
   "raw": "text_voice",
   "screen": "text",
   "voice": true,
   "answer_at_once": true,
   "label": {
    "en": "Text + voice",
    "vi": "Chữ + giọng nói",
    "zh": "文字 + 语音",
    "es": "Texto + voz"
   }
  },
  {
   "raw": "pictogram_voice",
   "screen": "pictogram",
   "voice": true,
   "answer_at_once": true,
   "label": {
    "en": "Pictogram + voice",
    "vi": "Hình biểu tượng + giọng nói",
    "zh": "图形符号 + 语音",
    "es": "Pictograma + voz"
   }
  }
 ],
 "format_notes": "Voice alone: the screen shows only a speaker symbol and Answer appears when the whole phrase has played (StudyRunnerPacing.voiceAnswerFallbackS = 10 s if the end is never reported). Combined formats: the screen alert and the same voice phrase start together, and Answer is there at once. The labels of the two new formats are drafts to proofread.",
 "design": {
  "since": "2026-12-02",
  "practice": "5 alerts first, one of each format in practice_order, each named on screen ('Practice 2 of 5 · Pictogram'), with feedback after each; every hazard once (shuffled), each with a random direction",
  "practice_order": [
   "text",
   "pictogram",
   "voice",
   "text_voice",
   "pictogram_voice"
  ],
  "test": "50 alerts, 10 per format, made per format as the earlier blocks were (every hazard twice with two different directions; directions 4, 3, 3 per format, the one shown 4 times rotating over the formats), then all 50 mixed in random order with the same hazard never twice in a row; the format is not named",
  "rest": "a 'Short break' screen with the alerts left before test alerts 11, 21, 31 and 41 (40, 30, 20, 10 left); Begin continues",
  "block_field": "block 0 = practice; blocks 1-5 = test alerts 1-10, 11-20, 21-30, 31-40, 41-50 (the stretches between breaks); index = practice 1-5, test 1-50",
  "orders": "none: no order is dealt (no Williams orders, no shared count); order_index is -1 or absent",
  "before": "until Dec 1, 2026: five blocks, one per format, each with 2 practice + 10 test alerts, in one of 10 Williams orders (see _versions/before_random_design_20261202)"
 },
 "schedule": {
  "algorithm": "StudySchedule.make(seed:rotation:gap:) in 03_SoundGuard_Research/Shared/StudyShared.swift (Dec 2, 2026). Random numbers: SeededGenerator (SplitMix64) and Swift's own shuffled(using:), randomElement(using:), Int.random(in:using:) and Double.random(in:using:) algorithms, which a port must reproduce exactly. Order of draws: practice (hazards shuffled; per practice alert a direction then a gap), then per format in StudyFormat.allCases order (text, pictogram, voice, text_voice, pictogram_voice) the hazards shuffled; then the 50 drawn one at a time (Int.random(in: 0..<allowed.count) over the remaining types whose hazard differs from the previous one, restarting on a dead end, up to 200 tries); then one gap per test alert.",
  "seed": "StudyID.seed(for: id): FNV-1a 64-bit over the ID's UTF-8 bytes",
  "rotation": "Int(seed % 3)",
  "gap_s": [
   15,
   45
  ],
  "practice_gap_s": [
   3,
   6
  ],
  "alerts_total": 55,
  "hazards": [
   "backup",
   "intellicone",
   "sonoblaster",
   "trafficguard",
   "shout"
  ],
  "alarm_class": {
   "backup": "BACKUP_ALARM",
   "intellicone": "INTELLICONE_INTRUSION_ALARM",
   "sonoblaster": "SONOBLASTER_INTRUSION_ALARM",
   "trafficguard": "TRAFFIC_GUARD_ALARM",
   "shout": "VERBAL_WARNING_SHOUT_ALARM"
  },
  "directions": [
   "moving_toward",
   "moving_away",
   "constant_distance"
  ],
  "participant_id": "StudyID.make: yyyyMMdd-HHmm-XXXX, 4 characters from ABCDEFGHJKLMNPQRSTUVWXYZ23456789",
  "practice_total": 5,
  "tests_per_format": 10,
  "tests_total": 50,
  "rest_every": 10
 },
 "pacing": {
  "countdown_s": 3,
  "next_skips_countdown": true,
  "response_time": "rt_s = alert onset to Answer; answer_total_s = alert onset to both answers given"
 },
 "questions_after_alert": {
  "hazard": "Which hazard? 5 buttons, random order, labels StudyText.hazardLabel",
  "direction": "Which direction? 3 buttons, random order",
  "practice_feedback": "Correct, or the right answer, for 2.5 s",
  "layout": "Two numbered cards on one screen, no scrolling: card 1 'Which hazard?' with the 5 alarm buttons in 2 columns (all five the same size; the 5th centred below the other four), card 2 'Which direction?' with the 3 direction buttons in one row. The order of the buttons is still drawn at random per alert and logged. The chosen button turns dark (neutral, never green or red) with a tick; it can be changed until the other question is answered. Same on the iPhone app, web app, Qualtrics and the lab app SoundGuard Research (iPhone answer page; the Watch keeps its two pages)."
 },
 "study_cap": {
  "complete_sessions": null,
  "note": "No limit since Dec 1, 2026: as many complete tests as come in (it was 60). A number here closes the study after that many complete tests on every platform (web script CAP, iPhone app completeSessionsCap, Qualtrics quota).",
  "closed_message": "This study is now closed. Thank you for your interest."
 },
 "watch_models": {
  "source": "03_SoundGuard_Research/iPhone/AlertSize.swift, WatchModel (points, points per inch, content insets)",
  "default_when_none": "s10_46",
  "list": [
   {
    "raw": "se40",
    "name": "Apple Watch SE, 40 mm",
    "points": [
     162,
     197
    ],
    "ppi_points": 163
   },
   {
    "raw": "se44",
    "name": "Apple Watch SE, 44 mm",
    "points": [
     184,
     224
    ],
    "ppi_points": 163
   },
   {
    "raw": "s7_41",
    "name": "Series 7, 8, 9 · 41 mm",
    "points": [
     176,
     215
    ],
    "ppi_points": 163
   },
   {
    "raw": "s7_45",
    "name": "Series 7, 8, 9 · 45 mm",
    "points": [
     198,
     242
    ],
    "ppi_points": 163
   },
   {
    "raw": "s10_42",
    "name": "Series 10, 11, 12 · 42 mm",
    "points": [
     187,
     223
    ],
    "ppi_points": 163
   },
   {
    "raw": "s10_46",
    "name": "Series 10, 11, 12 · 46 mm",
    "points": [
     208,
     248
    ],
    "ppi_points": 163
   },
   {
    "raw": "ultra",
    "name": "Ultra, Ultra 2 · 49 mm",
    "points": [
     205,
     251
    ],
    "ppi_points": 169
   },
   {
    "raw": "ultra3",
    "name": "Ultra 3, Ultra 4 · 49 mm",
    "points": [
     211,
     257
    ],
    "ppi_points": 163
   }
  ],
  "asked": "menu_on_alert_size_page",
  "shown_at": "s10_46",
  "note": "No separate question. The Alert size page has a menu 'Your Apple Watch' with 'No Apple Watch' (chosen at first; the alerts are then drawn at the Series 10, 11, 12 46 mm size) and the 8 models in the list below. Under it: the sample alert (BACKUP ALARM, moving toward you, text) at the chosen watch's real size, and Fine-tune size (75% to 125%) to match the participant's own watch held next to the screen. Recorded: watch_model (the model drawn; s10_46 for No Apple Watch), watch_model_choice (the model's raw value, or none), fine_tune.",
  "fine_tune": {
   "min": 0.75,
   "max": 1.25,
   "default": 1.0
  },
  "menu_texts": {
   "label": {
    "en": "Your Apple Watch",
    "vi": "Apple Watch của bạn",
    "zh": "你的 Apple Watch",
    "es": "Su Apple Watch"
   },
   "none": {
    "en": "No Apple Watch",
    "vi": "Không có Apple Watch",
    "zh": "没有 Apple Watch",
    "es": "Sin Apple Watch"
   },
   "none_note": {
    "en": "Without an Apple Watch, the alerts are shown at the size of an Apple Watch Series 12, 46 mm.",
    "vi": "Nếu không có Apple Watch, các cảnh báo sẽ được hiển thị theo kích thước của Apple Watch Series 12, 46 mm.",
    "zh": "如果没有 Apple Watch，警报将按 Apple Watch Series 12（46 毫米）的大小显示。",
    "es": "Sin Apple Watch, las alertas se muestran con el tamaño de un Apple Watch Series 12 de 46 mm."
   }
  }
 },
 "sound_check": {
  "phrase_hazard": "backup",
  "phrase_direction": "moving_toward",
  "choices": [
   {
    "hazard": "backup",
    "direction": "moving_toward",
    "correct": true
   },
   {
    "hazard": "backup",
    "direction": "moving_away"
   },
   {
    "hazard": "trafficguard",
    "direction": "moving_toward"
   }
  ],
  "rule": "a wrong choice plays the phrase again; the participant cannot go on until right",
  "label": "Each choice is the alarm name and the direction, as on a text alert (alarm name on the first line, direction words on the second), for example BACKUP ALARM / MOVING TOWARD YOU. Shown in random order. The two wrong choices differ from the phrase in the direction only, or in the alarm only, so the participant must hear both parts."
 },
 "background_questions": [
  {
   "id": "q1_role_type",
   "text": {
    "en": "I am a:"
   },
   "choices": [
    {
     "id": "professional",
     "en": "Professional"
    },
    {
     "id": "student",
     "en": "Student"
    }
   ]
  },
  {
   "id": "q2_role",
   "show_if": {
    "q1_role_type": "professional"
   },
   "text": {
    "en": "Your role:"
   },
   "groups": [
    {
     "en": "Managers",
     "choices": [
      {
       "id": "project_manager",
       "en": "Project manager"
      },
      {
       "id": "construction_site_manager",
       "en": "Construction or site manager"
      },
      {
       "id": "design_manager",
       "en": "Design manager"
      },
      {
       "id": "safety_manager",
       "en": "Safety manager"
      },
      {
       "id": "qaqc_manager",
       "en": "QA/QC manager"
      },
      {
       "id": "mep_manager",
       "en": "MEP manager"
      }
     ]
    },
    {
     "en": "Engineers",
     "choices": [
      {
       "id": "site_engineer",
       "en": "Site engineer"
      },
      {
       "id": "safety_engineer",
       "en": "Safety engineer"
      },
      {
       "id": "design_engineer",
       "en": "Design engineer"
      },
      {
       "id": "qaqc_engineer",
       "en": "QA/QC engineer"
      },
      {
       "id": "mep_engineer",
       "en": "MEP engineer"
      }
     ]
    },
    {
     "en": "Other roles",
     "choices": [
      {
       "id": "architect",
       "en": "Architect"
      },
      {
       "id": "surveyor",
       "en": "Surveyor"
      },
      {
       "id": "technician",
       "en": "Technician"
      },
      {
       "id": "foreman",
       "en": "Foreman"
      },
      {
       "id": "other",
       "en": "Other"
      }
     ]
    }
   ]
  },
  {
   "id": "q3_experience",
   "text": {
    "en": "Years of construction work experience, including internships (if you are a student):"
   },
   "choices": [
    {
     "id": "none",
     "en": "None"
    },
    {
     "id": "lt1",
     "en": "Less than 1"
    },
    {
     "id": "1_5",
     "en": "1 to 5"
    },
    {
     "id": "6_10",
     "en": "6 to 10"
    },
    {
     "id": "gt10",
     "en": "More than 10"
    }
   ]
  },
  {
   "id": "q4_hearing",
   "text": {
    "en": "Do you have difficulty hearing, even if using a hearing aid?"
   },
   "choices": [
    {
     "id": "no_difficulty",
     "en": "No difficulty"
    },
    {
     "id": "some_difficulty",
     "en": "Some difficulty"
    },
    {
     "id": "a_lot_of_difficulty",
     "en": "A lot of difficulty"
    },
    {
     "id": "cannot_hear",
     "en": "Cannot hear at all",
     "ends_test": true
    }
   ]
  },
  {
   "id": "q5_smartwatch",
   "text": {
    "en": "How often do you use a smartwatch?"
   },
   "choices": [
    {
     "id": "never",
     "en": "Never"
    },
    {
     "id": "used_once",
     "en": "I have used one"
    },
    {
     "id": "weekly",
     "en": "Every week"
    },
    {
     "id": "daily",
     "en": "Every day"
    }
   ]
  }
 ],
 "not_eligible_message": {
  "en": "Thank you for your interest. This test needs you to hear speech through earphones, so it ends here. Nothing has been saved."
 },
 "consent": {
  "en": {
   "title": "Effects of Alert Format on Recognizing Construction Warning Alarms on a Smartwatch: Accuracy and Response Time",
   "sections": [
    [
     "Study Purpose",
     "The purpose of this research is to learn how quickly and correctly construction professionals and students recognize warning alarms when a smartwatch alerts them with text, with a safety pictogram (a picture sign), with a voice, or with text or a pictogram together with a voice. The results will help design alerts that keep workers safe on construction sites."
    ],
    [
     "Voluntary Consent",
     "Your participation is voluntary, and you may stop at any time. Taking part, or not taking part, will not affect your employment, your grades, or any assessment or performance evaluation."
    ],
    [
     "Activities and Procedures",
     "You will answer a few questions about yourself and check that you can hear the voice. Then you will see or hear 55 short alerts: first 5 practice alerts, one of each type, then 50 test alerts in random order, with a short break after every 10. For each alert, you tap Answer as soon as you understand it, then choose which hazard it warns of and which way it moves."
    ],
    [
     "Participation Time",
     "It will take you about {MINUTES} minutes to be in this study."
    ],
    [
     "Risks and Discomforts",
     "We do not know of any risks or discomforts to you in this research study. Please keep the volume at a comfortable level."
    ],
    [
     "Possible Benefits",
     "You may not benefit directly from taking part in this study."
    ],
    [
     "Eligibility",
     "You can take part if you are 18 years of age or older and are one of the following: a construction professional (manager, engineer, or other role) working for an owner/client/employer, a consultant, or a contractor; or a student in construction, civil engineering, or a related field. You must be able to hear speech through earphones or headphones (with your hearing aid, if you use one). You need earphones or headphones and {DEVICE}."
    ],
    [
     "Protection of Privacy and Confidentiality",
     "The results of this study may be published in scientific journals, professional publications, or educational presentations. We do not ask for your name. Your answers are stored under a random code. Because they are not linked to your name, we cannot remove them {REMOVE_AFTER}.{EMAIL_NOTE} The de-identified information could be used for future research studies or distributed to another investigator for future research studies without additional informed consent from you or your legally authorized representative."
    ],
    [
     "Contact Information",
     "If you have any questions related to the study or if any problems arise, please contact Tin Duong at tind@clemson.edu."
    ],
    [
     "Consent",
     "By taking part in the study, you indicate that you have read the information written above, been allowed to ask any questions, and are voluntarily choosing to take part in this research. You do not give up any legal rights by taking part in this research study."
    ]
   ],
   "agree": "I have read the information above, and I agree to take part in this study.",
   "disagree": "I do not agree.",
   "platform_fill": {
    "iphone_app": {
     "MINUTES": "20",
     "DEVICE": "an iPhone",
     "EMAIL_NOTE": " If you send your results by email, we see your email address; we save the attached file under its code and delete the email.",
     "REMOVE_AFTER": "after you send them"
    },
    "web_app": {
     "MINUTES": "20",
     "DEVICE": "a phone or computer with a web browser",
     "EMAIL_NOTE": " If you send your results with your own email app, we see your email address; we save the attached file under its code and delete the email.",
     "REMOVE_AFTER": "after you send them"
    },
    "qualtrics": {
     "MINUTES": "25 to 30",
     "DEVICE": "a computer or phone that can open the survey",
     "EMAIL_NOTE": "",
     "REMOVE_AFTER": "after you finish"
    }
   }
  },
  "vi": {
   "title": "Ảnh hưởng của hình thức cảnh báo đến việc nhận biết còi báo động trong xây dựng trên đồng hồ thông minh: Độ chính xác và thời gian phản ứng",
   "sections": [
    [
     "Mục đích nghiên cứu",
     "Mục đích của nghiên cứu này là tìm hiểu những người đang làm việc trong ngành xây dựng và sinh viên ngành xây dựng nhận biết các còi báo động nhanh và chính xác đến mức nào khi đồng hồ thông minh cảnh báo họ bằng chữ, bằng hình biểu tượng an toàn (một biển báo bằng hình), bằng giọng nói, hoặc bằng chữ hay hình biểu tượng kèm theo giọng nói. Kết quả sẽ giúp thiết kế các cảnh báo giữ an toàn cho người lao động trên công trường xây dựng."
    ],
    [
     "Tham gia tự nguyện",
     "Việc tham gia của bạn là tự nguyện, và bạn có thể dừng bất cứ lúc nào. Việc tham gia hay không tham gia sẽ không ảnh hưởng đến công việc, điểm số, hay bất kỳ đánh giá hoặc xếp loại kết quả làm việc nào của bạn."
    ],
    [
     "Hoạt động và quy trình",
     "Bạn sẽ trả lời một vài câu hỏi về bản thân và kiểm tra để chắc rằng bạn nghe được giọng nói. Sau đó, bạn sẽ xem hoặc nghe 55 cảnh báo ngắn: trước tiên là 5 cảnh báo luyện tập, mỗi loại một cảnh báo, rồi 50 cảnh báo kiểm tra theo thứ tự ngẫu nhiên, có nghỉ ngắn sau mỗi 10 cảnh báo. Với mỗi cảnh báo, bạn chạm nút Trả lời ngay khi hiểu cảnh báo, rồi chọn mối nguy mà cảnh báo đó báo hiệu và hướng di chuyển của nó."
    ],
    [
     "Thời gian tham gia",
     "Bạn sẽ mất khoảng {MINUTES} phút để tham gia nghiên cứu này."
    ],
    [
     "Rủi ro và khó chịu",
     "Chúng tôi không biết có rủi ro hay sự khó chịu nào đối với bạn trong nghiên cứu này. Vui lòng để âm lượng ở mức dễ chịu."
    ],
    [
     "Lợi ích có thể có",
     "Bạn có thể không nhận được lợi ích trực tiếp nào từ việc tham gia nghiên cứu này."
    ],
    [
     "Điều kiện tham gia",
     "Bạn có thể tham gia nếu bạn từ 18 tuổi trở lên và thuộc một trong các nhóm sau: người làm việc trong ngành xây dựng (quản lý, kỹ sư hoặc vai trò khác) cho chủ đầu tư/khách hàng/người sử dụng lao động, đơn vị tư vấn hoặc nhà thầu; hoặc sinh viên ngành xây dựng, kỹ thuật xây dựng dân dụng hoặc một ngành liên quan. Bạn phải nghe được lời nói qua tai nghe (cùng với máy trợ thính, nếu bạn có dùng). Bạn cần có tai nghe và {DEVICE}."
    ],
    [
     "Bảo vệ quyền riêng tư và bảo mật",
     "Kết quả của nghiên cứu này có thể được công bố trên các tạp chí khoa học, ấn phẩm chuyên ngành hoặc bài trình bày giáo dục. Chúng tôi không hỏi tên của bạn. Các câu trả lời của bạn được lưu dưới một mã ngẫu nhiên. Vì chúng không gắn với tên của bạn, chúng tôi không thể xóa chúng {REMOVE_AFTER}.{EMAIL_NOTE} Thông tin đã được loại bỏ danh tính có thể được dùng cho các nghiên cứu trong tương lai hoặc được chia sẻ với một nhà nghiên cứu khác cho các nghiên cứu trong tương lai mà không cần thêm sự đồng ý của bạn hoặc người đại diện hợp pháp của bạn."
    ],
    [
     "Thông tin liên hệ",
     "Nếu bạn có bất kỳ câu hỏi nào liên quan đến nghiên cứu hoặc gặp bất kỳ vấn đề nào, vui lòng liên hệ Tin Duong qua email tind@clemson.edu."
    ],
    [
     "Đồng ý",
     "Khi tham gia nghiên cứu, bạn xác nhận rằng bạn đã đọc các thông tin ở trên, đã được phép đặt bất kỳ câu hỏi nào, và tự nguyện chọn tham gia nghiên cứu này. Bạn không từ bỏ bất kỳ quyền hợp pháp nào khi tham gia nghiên cứu này."
    ]
   ],
   "agree": "Tôi đã đọc thông tin ở trên và tôi đồng ý tham gia nghiên cứu này.",
   "disagree": "Tôi không đồng ý.",
   "platform_fill": {
    "iphone_app": {
     "MINUTES": "20",
     "DEVICE": "một chiếc iPhone",
     "EMAIL_NOTE": " Nếu bạn gửi kết quả qua email, chúng tôi sẽ thấy địa chỉ email của bạn; chúng tôi lưu tệp đính kèm theo mã của tệp và xóa email đó.",
     "REMOVE_AFTER": "sau khi bạn đã gửi"
    },
    "web_app": {
     "MINUTES": "20",
     "DEVICE": "một chiếc điện thoại hoặc máy tính có trình duyệt web",
     "EMAIL_NOTE": " Nếu bạn gửi kết quả bằng ứng dụng email của chính bạn, chúng tôi sẽ thấy địa chỉ email của bạn; chúng tôi lưu tệp đính kèm theo mã của tệp và xóa email đó.",
     "REMOVE_AFTER": "sau khi bạn đã gửi"
    },
    "qualtrics": {
     "MINUTES": "25 đến 30",
     "DEVICE": "một chiếc máy tính hoặc điện thoại có thể mở bảng khảo sát",
     "EMAIL_NOTE": "",
     "REMOVE_AFTER": "sau khi bạn hoàn thành"
    }
   }
  },
  "zh": {
   "title": "智能手表上的警报形式对识别建筑施工警报的影响：准确率与反应时间",
   "sections": [
    [
     "研究目的",
     "本研究旨在了解：当智能手表用文字、安全图形符号（一种图示标志）或语音发出提醒，或将文字或图形符号与语音同时使用时，建筑从业人员和学生识别警报的速度和准确程度。研究结果将有助于设计能保障建筑工地工人安全的警报。"
    ],
    [
     "自愿参与",
     "你的参与完全自愿，你可以随时停止。参加或不参加本研究，都不会影响你的工作、成绩，或任何考核或绩效评估。"
    ],
    [
     "活动与流程",
     "你将回答几个关于你自己的问题，并确认你能听清语音。然后你将看到或听到 55 个简短警报：先是 5 个练习警报，每种一个，然后是按随机顺序出现的 50 个测试警报，每 10 个之后有一次短暂休息。对于每个警报，你一理解其内容就立即轻点“回答”，然后选择它提示的是哪种危险，以及它朝哪个方向移动。"
    ],
    [
     "参与时间",
     "参加本研究大约需要 {MINUTES} 分钟。"
    ],
    [
     "风险与不适",
     "据我们所知，参加本研究不会给你带来任何风险或不适。请将音量保持在舒适的水平。"
    ],
    [
     "可能的益处",
     "你可能不会从参加本研究中直接获益。"
    ],
    [
     "参与资格",
     "如果你年满 18 周岁，并属于以下人员之一，即可参加：为业主/客户/雇主、咨询单位或承包商工作的建筑从业人员（管理人员、工程师或其他岗位）；或建筑、土木工程或相关专业的学生。你必须能够通过耳机听清语音（如使用助听器，可佩戴助听器）。你需要一副耳机和{DEVICE}。"
    ],
    [
     "隐私保护与保密",
     "本研究的结果可能发表在科学期刊、专业出版物或教学报告中。我们不会询问你的姓名。你的回答以一个随机编号保存。由于这些回答不与你的姓名关联，{REMOVE_AFTER}我们无法删除它们。{EMAIL_NOTE}去除身份信息后的资料可能用于今后的研究，或提供给其他研究人员用于今后的研究，而无需另行征得你或你的法定代理人的知情同意。"
    ],
    [
     "联系方式",
     "如对本研究有任何疑问或遇到任何问题，请联系 Tin Duong（tind@clemson.edu）。"
    ],
    [
     "同意",
     "参加本研究即表示你已阅读上述信息，有机会提出任何问题，并自愿选择参加本研究。参加本研究不会使你放弃任何法律权利。"
    ]
   ],
   "agree": "我已阅读上述信息，并同意参加本研究。",
   "disagree": "我不同意。",
   "platform_fill": {
    "iphone_app": {
     "MINUTES": "20",
     "DEVICE": "一部 iPhone",
     "EMAIL_NOTE": "如果你通过电子邮件发送结果，我们会看到你的电子邮件地址；我们会按编号保存附件并删除该邮件。",
     "REMOVE_AFTER": "你发送后"
    },
    "web_app": {
     "MINUTES": "20",
     "DEVICE": "带网页浏览器的手机或电脑",
     "EMAIL_NOTE": "如果你用自己的电子邮件应用发送结果，我们会看到你的电子邮件地址；我们会按编号保存附件并删除该邮件。",
     "REMOVE_AFTER": "你发送后"
    },
    "qualtrics": {
     "MINUTES": "25 到 30",
     "DEVICE": "能打开问卷的电脑或手机",
     "EMAIL_NOTE": "",
     "REMOVE_AFTER": "你完成后"
    }
   }
  },
  "es": {
   "title": "Efectos del formato de alerta en el reconocimiento de alarmas de advertencia de construcción en un reloj inteligente: precisión y tiempo de respuesta",
   "sections": [
    [
     "Propósito del estudio",
     "El propósito de esta investigación es conocer con qué rapidez y exactitud los profesionales y estudiantes de la construcción reconocen alarmas de advertencia cuando un reloj inteligente los alerta con texto, con un pictograma de seguridad (una señal con imagen), con una voz, o con texto o un pictograma junto con una voz. Los resultados ayudarán a diseñar alertas que mantengan seguros a los trabajadores en las obras de construcción."
    ],
    [
     "Consentimiento voluntario",
     "Su participación es voluntaria y puede dejar el estudio en cualquier momento. Participar o no participar no afectará su empleo, sus calificaciones ni ninguna evaluación o valoración de su desempeño."
    ],
    [
     "Actividades y procedimientos",
     "Responderá algunas preguntas sobre usted y comprobará que puede oír la voz. Luego verá u oirá 55 alertas breves: primero 5 alertas de práctica, una de cada tipo, y luego 50 alertas de prueba en orden aleatorio, con una pausa breve después de cada 10. En cada alerta, tocará Responder en cuanto la entienda y luego elegirá de qué peligro avisa y hacia dónde se mueve."
    ],
    [
     "Tiempo de participación",
     "Participar en este estudio le tomará unos {MINUTES} minutos."
    ],
    [
     "Riesgos y molestias",
     "No conocemos ningún riesgo ni molestia para usted en este estudio. Mantenga el volumen a un nivel cómodo."
    ],
    [
     "Posibles beneficios",
     "Es posible que no obtenga un beneficio directo por participar en este estudio."
    ],
    [
     "Requisitos para participar",
     "Puede participar si tiene 18 años o más y es una de las siguientes personas: un profesional de la construcción (gerente, ingeniero u otro puesto) que trabaja para un propietario/cliente/empleador, una consultora o un contratista; o un estudiante de construcción, ingeniería civil o un campo relacionado. Debe poder oír la voz con audífonos o auriculares (con su aparato auditivo, si lo usa). Necesita audífonos o auriculares y {DEVICE}."
    ],
    [
     "Protección de la privacidad y confidencialidad",
     "Los resultados de este estudio pueden publicarse en revistas científicas, publicaciones profesionales o presentaciones educativas. No le pedimos su nombre. Sus respuestas se guardan con un código aleatorio. Como no están vinculadas a su nombre, no podemos eliminarlas {REMOVE_AFTER}.{EMAIL_NOTE} La información sin datos de identificación podría usarse en estudios futuros o compartirse con otro investigador para estudios futuros sin un consentimiento informado adicional de usted o de su representante legal autorizado."
    ],
    [
     "Información de contacto",
     "Si tiene alguna pregunta sobre el estudio o surge algún problema, comuníquese con Tin Duong en tind@clemson.edu."
    ],
    [
     "Consentimiento",
     "Al participar en el estudio, usted indica que ha leído la información anterior, que se le ha permitido hacer preguntas y que elige voluntariamente participar en esta investigación. No renuncia a ningún derecho legal por participar en este estudio."
    ]
   ],
   "agree": "He leído la información anterior y acepto participar en este estudio.",
   "disagree": "No acepto.",
   "platform_fill": {
    "iphone_app": {
     "MINUTES": "20",
     "DEVICE": "un iPhone",
     "EMAIL_NOTE": " Si envía sus resultados por correo electrónico, veremos su dirección de correo; guardamos el archivo adjunto con su código y eliminamos el correo.",
     "REMOVE_AFTER": "después de que las envíe"
    },
    "web_app": {
     "MINUTES": "20",
     "DEVICE": "un teléfono o una computadora con navegador web",
     "EMAIL_NOTE": " Si envía sus resultados con su propia aplicación de correo, veremos su dirección de correo; guardamos el archivo adjunto con su código y eliminamos el correo.",
     "REMOVE_AFTER": "después de que las envíe"
    },
    "qualtrics": {
     "MINUTES": "25 a 30",
     "DEVICE": "una computadora o un teléfono que pueda abrir la encuesta",
     "EMAIL_NOTE": "",
     "REMOVE_AFTER": "después de que termine"
    }
   }
  },
  "note": "All four languages; vi/zh/es proofread on 2026-12-01 (common/Proofreading_2026-12-01.md). Each language has its own platform_fill for {MINUTES}, {DEVICE}, {EMAIL_NOTE} and {REMOVE_AFTER}."
 },
 "stimuli_files": {
  "about": "Pictures and voice files for the web app and Qualtrics (the iPhone app draws and speaks them itself). Made by 2_web_app, used by 3_qualtrics. Paths are relative to 06_SoundGuard_Alert_Test/common/stimuli/.",
  "alert_picture": "alerts/{screen}_{hazard}_{direction}.png  (screen = text or pictogram; direction = moving_toward, moving_away or constant_distance; drawn at the Watch's layout, 3x the s10_46 points, the light appearance)",
  "voice_screen_picture": "alerts/speaker.png",
  "voice_file": "voice/{lang}/{hazard}_{direction}.m4a  (the app's phrase, VoiceAlerts in Localization.swift)",
  "sound_check": "voice/{lang}/backup_moving_toward.m4a"
 },
 "translations": "New texts (consent, background questions, messages) are English only here; vi, zh and es are added later in this one file and proofread. Until then each platform falls back to English for them. Texts that already exist in the app (alarm names, direction words, voice phrases, format labels, How it works, buttons) come from 03_SoundGuard_Research/Shared/Localization.swift in all four languages.",
 "data_out": {
  "response_log_columns": "StudyLog.header in 03_SoundGuard_Research/Shared/StudyShared.swift, unchanged; alert_device = iphone_alone (app), web, or qualtrics. Since Dec 2, 2026 block 0 = practice and blocks 1-5 = test alerts 1-10 ... 41-50; trial = 1-5 (practice) or 1-50 (test); format varies within a block.",
  "study_info_adds": [
   "platform",
   "design (practice_1_per_format_then_50_tests_random_order), practice_order, tests_per_format, tests_total, rest_every",
   "watch_model",
   "background (the 5 answers by id)",
   "audio_route",
   "language",
   "app_or_page_version"
  ],
  "folders": {
   "iphone_app": "04_SoundGuard_Analysis/input/H2_pictogram_vs_text/online/",
   "web_app": "04_SoundGuard_Analysis/input/H2_pictogram_vs_text/online_web/",
   "qualtrics": "04_SoundGuard_Analysis/input/H2_pictogram_vs_text/online_qualtrics/"
  }
 },
 "appearance": {
  "choices": [
   "light",
   "dark"
  ],
  "default": "light",
  "where": "chosen with the language, once, in the step 'Language and appearance' (with a small preview); not repeated anywhere else (no language or appearance setting on the iPhone app's home screen)",
  "rule": "Every screen and alert follows the choice, whatever the device's own setting; fixed once the test starts; recorded as theme. Stimuli: alerts/{theme}/... (both sets)."
 },
 "results_email": {
  "address": "tind@clemson.edu",
  "rule": "The email address in every To: line, the consent's contact and the end messages. Only Tin Duong is named as the contact.",
  "web_app": "No bank-card step and no participant email app: 'Send results by email' asks the study's Apps Script to email tind@clemson.edu with the test's results file attached (MailApp), then shows 'Sent. Thank you! You can close this page.' If the server cannot be reached: download the file and open an email to tind@clemson.edu, with steps.",
  "after_sending": "A thank-you that says the page or app can be closed (all platforms with email)."
 },
 "web_alert_size": "No bank-card calibration (Jake, Dec 1). The alert is drawn at the watch's size using a standard CSS pixel size: 163 CSS px per inch on phones and tablets (iOS points and Android dp are about 1/160 in), 96 per inch on computers; recorded as size_method = standard_css.",
 "participant_texts": {
  "about": "ONE wording for every shared screen on all platforms (iPhone app, web app, Qualtrics), in en/vi/zh/es (vi/zh/es proofread on 2026-12-01, see common/Proofreading_2026-12-01.md; the researcher confirms the items listed there). Keys follow the iPhone app's Localization.swift. size.hint is the iPhone wording, size.hint_screen the web/Qualtrics one; finish.emailed (app) / finish.emailed_page (web); finish.attach_send is the web fallback after opening the participant's own email app (never 'Sent'). language.note_qualtrics is the Qualtrics language page's note. appearance.note_qualtrics is the Qualtrics Appearance page's note (Dec 2, 2026: in Qualtrics, Dark changes only the alerts).",
  "texts": {
   "language.title": {
    "en": "Language and appearance",
    "vi": "Ngôn ngữ và giao diện",
    "zh": "语言和外观",
    "es": "Idioma y apariencia"
   },
   "appearance.note": {
    "en": "Choose how the screens and alerts look.",
    "vi": "Chọn cách hiển thị các màn hình và cảnh báo.",
    "zh": "选择屏幕和警报的外观。",
    "es": "Elija cómo se ven las pantallas y las alertas."
   },
   "appearance.light": {
    "en": "Light",
    "vi": "Sáng",
    "zh": "浅色",
    "es": "Claro"
   },
   "appearance.dark": {
    "en": "Dark",
    "vi": "Tối",
    "zh": "深色",
    "es": "Oscuro"
   },
   "nav.next": {
    "en": "Next",
    "vi": "Tiếp theo",
    "zh": "下一步",
    "es": "Siguiente"
   },
   "nav.back": {
    "en": "Back",
    "vi": "Quay lại",
    "zh": "返回",
    "es": "Atrás"
   },
   "bg.title": {
    "en": "About you",
    "vi": "Thông tin về bạn",
    "zh": "关于你",
    "es": "Sobre usted"
   },
   "bg.count": {
    "en": "Question %d of %d",
    "vi": "Câu hỏi %d/%d",
    "zh": "第 %d/%d 题",
    "es": "Pregunta %d de %d"
   },
   "bg.q1_role_type": {
    "en": "I am a:",
    "vi": "Tôi là:",
    "zh": "我是：",
    "es": "Soy:"
   },
   "bg.q1_role_type.professional": {
    "en": "Construction professional",
    "vi": "Người đang làm việc trong ngành xây dựng",
    "zh": "建筑从业人员",
    "es": "Profesional de la construcción"
   },
   "bg.q1_role_type.student": {
    "en": "Student",
    "vi": "Sinh viên",
    "zh": "学生",
    "es": "Estudiante"
   },
   "bg.q2_role": {
    "en": "Your role:",
    "vi": "Vai trò của bạn:",
    "zh": "你的岗位：",
    "es": "Su puesto:"
   },
   "bg.q2_role.architect": {
    "en": "Architect",
    "vi": "Kiến trúc sư",
    "zh": "建筑师",
    "es": "Arquitecto"
   },
   "bg.q2_role.construction_site_manager": {
    "en": "Construction or site manager",
    "vi": "Quản lý thi công hoặc chỉ huy trưởng công trường",
    "zh": "施工经理或现场经理",
    "es": "Gerente de construcción o de obra"
   },
   "bg.q2_role.design_engineer": {
    "en": "Design engineer",
    "vi": "Kỹ sư thiết kế",
    "zh": "设计工程师",
    "es": "Ingeniero de diseño"
   },
   "bg.q2_role.design_manager": {
    "en": "Design manager",
    "vi": "Quản lý thiết kế",
    "zh": "设计经理",
    "es": "Gerente de diseño"
   },
   "bg.q2_role.foreman": {
    "en": "Foreman",
    "vi": "Đốc công",
    "zh": "工长",
    "es": "Capataz"
   },
   "bg.q2_role.group.engineers": {
    "en": "Engineers",
    "vi": "Kỹ sư",
    "zh": "工程师",
    "es": "Ingenieros"
   },
   "bg.q2_role.group.managers": {
    "en": "Managers",
    "vi": "Quản lý",
    "zh": "管理人员",
    "es": "Gerentes"
   },
   "bg.q2_role.group.other_roles": {
    "en": "Other roles",
    "vi": "Vai trò khác",
    "zh": "其他岗位",
    "es": "Otros puestos"
   },
   "bg.q2_role.mep_engineer": {
    "en": "MEP engineer",
    "vi": "Kỹ sư MEP (cơ điện)",
    "zh": "机电（MEP）工程师",
    "es": "Ingeniero de instalaciones (MEP)"
   },
   "bg.q2_role.mep_manager": {
    "en": "MEP manager",
    "vi": "Quản lý MEP (cơ điện)",
    "zh": "机电（MEP）经理",
    "es": "Gerente de instalaciones (MEP)"
   },
   "bg.q2_role.other": {
    "en": "Other",
    "vi": "Khác",
    "zh": "其他",
    "es": "Otro"
   },
   "bg.q2_role.project_manager": {
    "en": "Project manager",
    "vi": "Quản lý dự án",
    "zh": "项目经理",
    "es": "Gerente de proyecto"
   },
   "bg.q2_role.qaqc_engineer": {
    "en": "QA/QC engineer",
    "vi": "Kỹ sư QA/QC",
    "zh": "QA/QC 工程师",
    "es": "Ingeniero de QA/QC"
   },
   "bg.q2_role.qaqc_manager": {
    "en": "QA/QC manager",
    "vi": "Quản lý QA/QC",
    "zh": "QA/QC 经理",
    "es": "Gerente de QA/QC"
   },
   "bg.q2_role.safety_engineer": {
    "en": "Safety engineer",
    "vi": "Kỹ sư an toàn",
    "zh": "安全工程师",
    "es": "Ingeniero de seguridad"
   },
   "bg.q2_role.safety_manager": {
    "en": "Safety manager",
    "vi": "Quản lý an toàn",
    "zh": "安全经理",
    "es": "Gerente de seguridad"
   },
   "bg.q2_role.site_engineer": {
    "en": "Site engineer",
    "vi": "Kỹ sư hiện trường",
    "zh": "现场工程师",
    "es": "Ingeniero de obra"
   },
   "bg.q2_role.surveyor": {
    "en": "Surveyor",
    "vi": "Kỹ sư trắc địa",
    "zh": "测量师",
    "es": "Topógrafo"
   },
   "bg.q2_role.technician": {
    "en": "Technician",
    "vi": "Kỹ thuật viên",
    "zh": "技术员",
    "es": "Técnico"
   },
   "bg.q3_experience": {
    "en": "Years of construction work experience, including internships (if you are a student):",
    "vi": "Số năm kinh nghiệm làm việc trong ngành xây dựng, kể cả thời gian thực tập (nếu bạn là sinh viên):",
    "zh": "建筑行业工作年限（如果你是学生，包括实习）：",
    "es": "Años de experiencia laboral en construcción, incluidas las prácticas (si es estudiante):"
   },
   "bg.q3_experience.1_5": {
    "en": "1 to 5",
    "vi": "Từ 1 đến 5 năm",
    "zh": "1 至 5 年",
    "es": "De 1 a 5"
   },
   "bg.q3_experience.6_10": {
    "en": "6 to 10",
    "vi": "Từ 6 đến 10 năm",
    "zh": "6 至 10 年",
    "es": "De 6 a 10"
   },
   "bg.q3_experience.gt10": {
    "en": "More than 10",
    "vi": "Trên 10 năm",
    "zh": "10 年以上",
    "es": "Más de 10"
   },
   "bg.q3_experience.lt1": {
    "en": "Less than 1",
    "vi": "Dưới 1 năm",
    "zh": "不到 1 年",
    "es": "Menos de 1"
   },
   "bg.q3_experience.none": {
    "en": "None",
    "vi": "Chưa có",
    "zh": "无",
    "es": "Ninguno"
   },
   "bg.q4_hearing": {
    "en": "Do you have difficulty hearing, even if using a hearing aid?",
    "vi": "Bạn có gặp khó khăn khi nghe không, kể cả khi dùng máy trợ thính?",
    "zh": "即使使用助听器，你是否有听力困难？",
    "es": "¿Tiene dificultad para oír, incluso si usa un aparato auditivo?"
   },
   "bg.q4_hearing.a_lot_of_difficulty": {
    "en": "A lot of difficulty",
    "vi": "Rất khó khăn",
    "zh": "有很大困难",
    "es": "Mucha dificultad"
   },
   "bg.q4_hearing.cannot_hear": {
    "en": "Cannot hear at all",
    "vi": "Hoàn toàn không nghe được",
    "zh": "完全听不到",
    "es": "No puedo oír nada"
   },
   "bg.q4_hearing.no_difficulty": {
    "en": "No difficulty",
    "vi": "Không khó khăn",
    "zh": "没有困难",
    "es": "Ninguna dificultad"
   },
   "bg.q4_hearing.some_difficulty": {
    "en": "Some difficulty",
    "vi": "Hơi khó khăn",
    "zh": "有些困难",
    "es": "Alguna dificultad"
   },
   "bg.q5_smartwatch": {
    "en": "How often do you use a smartwatch?",
    "vi": "Bạn dùng đồng hồ thông minh thường xuyên đến mức nào?",
    "zh": "你多久使用一次智能手表？",
    "es": "¿Con qué frecuencia usa un reloj inteligente?"
   },
   "bg.q5_smartwatch.daily": {
    "en": "Every day",
    "vi": "Hằng ngày",
    "zh": "每天",
    "es": "Todos los días"
   },
   "bg.q5_smartwatch.never": {
    "en": "Never",
    "vi": "Chưa bao giờ",
    "zh": "从不",
    "es": "Nunca"
   },
   "bg.q5_smartwatch.used_once": {
    "en": "I have used one",
    "vi": "Đã từng dùng",
    "zh": "曾经用过",
    "es": "Lo he usado alguna vez"
   },
   "bg.q5_smartwatch.weekly": {
    "en": "Every week",
    "vi": "Hằng tuần",
    "zh": "每周",
    "es": "Cada semana"
   },
   "end.declined": {
    "en": "Thank you for your interest. The test has ended, and nothing has been saved.",
    "vi": "Cảm ơn bạn đã quan tâm. Bài kiểm tra đã kết thúc và không có dữ liệu nào được lưu.",
    "zh": "感谢你的关注。测试已结束，未保存任何内容。",
    "es": "Gracias por su interés. La prueba ha terminado y no se ha guardado nada."
   },
   "end.not_eligible": {
    "en": "Thank you for your interest. This test needs you to hear speech through earphones, so it ends here. Nothing has been saved.",
    "vi": "Cảm ơn bạn đã quan tâm. Bài kiểm tra này yêu cầu bạn nghe được lời nói qua tai nghe, nên bài kiểm tra kết thúc tại đây. Không có dữ liệu nào được lưu.",
    "zh": "感谢你的关注。本测试要求你能通过耳机听清语音，因此测试到此结束。未保存任何内容。",
    "es": "Gracias por su interés. Esta prueba requiere que pueda oír la voz con audífonos o auriculares, así que termina aquí. No se ha guardado nada."
   },
   "home.closed": {
    "en": "This study is now closed. Thank you for your interest.",
    "vi": "Nghiên cứu này đã kết thúc. Cảm ơn bạn đã quan tâm.",
    "zh": "本研究已结束。感谢你的关注。",
    "es": "Este estudio ya está cerrado. Gracias por su interés."
   },
   "size.title": {
    "en": "Alert size",
    "vi": "Kích thước cảnh báo",
    "zh": "警报大小",
    "es": "Tamaño de la alerta"
   },
   "size.menu_label": {
    "en": "Your Apple Watch",
    "vi": "Apple Watch của bạn",
    "zh": "你的 Apple Watch",
    "es": "Su Apple Watch"
   },
   "size.none": {
    "en": "No Apple Watch",
    "vi": "Không có Apple Watch",
    "zh": "没有 Apple Watch",
    "es": "Sin Apple Watch"
   },
   "size.none_note": {
    "en": "Without an Apple Watch, the alerts are shown at the size of an Apple Watch Series 12, 46 mm.",
    "vi": "Nếu không có Apple Watch, các cảnh báo sẽ được hiển thị theo kích thước của Apple Watch Series 12, 46 mm.",
    "zh": "如果没有 Apple Watch，警报将按 Apple Watch Series 12（46 毫米）的大小显示。",
    "es": "Sin Apple Watch, las alertas se muestran con el tamaño de un Apple Watch Series 12 de 46 mm."
   },
   "size.hint": {
    "en": "Choose your Apple Watch. If you are wearing it, hold it next to the iPhone and change the size until the alert is as large as your watch screen. If not, leave it at 100%.",
    "vi": "Chọn Apple Watch của bạn. Nếu bạn đang đeo đồng hồ, hãy đặt nó cạnh iPhone và chỉnh kích thước cho đến khi cảnh báo lớn bằng màn hình đồng hồ. Nếu không, hãy để ở 100%.",
    "zh": "选择你的 Apple Watch。如果你戴着它，请把手表放在 iPhone 旁边，调整大小，直到警报与手表屏幕一样大。如果没有，请保持 100%。",
    "es": "Elija su Apple Watch. Si lo lleva puesto, colóquelo junto al iPhone y cambie el tamaño hasta que la alerta sea tan grande como la pantalla del reloj. Si no, déjelo en 100 %."
   },
   "sound.title": {
    "en": "Sound check",
    "vi": "Kiểm tra âm thanh",
    "zh": "声音检查",
    "es": "Prueba de sonido"
   },
   "sound.step1": {
    "en": "Connect your earphones or headphones and set a comfortable volume.",
    "vi": "Kết nối tai nghe và chỉnh âm lượng ở mức dễ chịu.",
    "zh": "连接耳机，并把音量调到舒适的水平。",
    "es": "Conecte sus audífonos o auriculares y ajuste un volumen cómodo."
   },
   "sound.step2": {
    "en": "Tap Play and listen.",
    "vi": "Chạm nút Phát và lắng nghe.",
    "zh": "轻点“播放”并仔细听。",
    "es": "Toque Reproducir y escuche."
   },
   "sound.play": {
    "en": "Play",
    "vi": "Phát",
    "zh": "播放",
    "es": "Reproducir"
   },
   "sound.question": {
    "en": "Which alarm did you hear?",
    "vi": "Bạn đã nghe thấy còi báo động nào?",
    "zh": "你听到的是哪种警报？",
    "es": "¿Qué alarma oyó?"
   },
   "sound.wrong": {
    "en": "Not quite. Listen again.",
    "vi": "Chưa đúng. Hãy nghe lại.",
    "zh": "不对，请再听一遍。",
    "es": "No es correcto. Escuche de nuevo."
   },
   "sound.right": {
    "en": "Correct. You can hear the voice.",
    "vi": "Đúng rồi. Bạn nghe được giọng nói.",
    "zh": "正确，你能听清语音。",
    "es": "Correcto. Puede oír la voz."
   },
   "test.how_1": {
    "en": "Each alert warns you of a hazard. You see it (text or pictogram), hear it (voice), or both.",
    "vi": "Mỗi cảnh báo cho bạn biết một mối nguy. Bạn sẽ nhìn thấy cảnh báo (chữ hoặc hình biểu tượng), nghe cảnh báo (giọng nói), hoặc cả hai.",
    "zh": "每个警报提示一种危险。警报以文字或图形符号显示，或以语音播报，或两者同时出现。",
    "es": "Cada alerta le avisa de un peligro. La verá (texto o pictograma), la oirá (voz) o ambas cosas."
   },
   "test.how_3": {
    "en": "When the alert comes, tap Answer as soon as you understand it. A voice-only alert plays to the end before Answer appears.",
    "vi": "Khi cảnh báo xuất hiện, hãy chạm nút Trả lời ngay khi bạn hiểu cảnh báo. Với cảnh báo chỉ có giọng nói, nút Trả lời chỉ hiện ra sau khi phát hết câu.",
    "zh": "警报出现后，一理解警报内容就立即轻点“回答”。仅有语音的警报会完整播放，播放结束后才显示“回答”。",
    "es": "Cuando aparezca la alerta, toque Responder en cuanto la entienda. Una alerta solo de voz se reproduce hasta el final antes de que se muestre Responder."
   },
   "test.how_headphones": {
    "en": "Keep your earphones on for the whole test.",
    "vi": "Hãy đeo tai nghe trong suốt bài kiểm tra.",
    "zh": "整个测试过程中请一直戴着耳机。",
    "es": "Mantenga puestos los audífonos o auriculares durante toda la prueba."
   },
   "test.start": {
    "en": "Start the test",
    "vi": "Bắt đầu bài kiểm tra",
    "zh": "开始测试",
    "es": "Comenzar la prueba"
   },
   "finish.stopped": {
    "en": "Test stopped. Thank you!",
    "vi": "Đã dừng bài kiểm tra. Cảm ơn bạn!",
    "zh": "测试已停止，谢谢！",
    "es": "Prueba detenida. ¡Gracias!"
   },
   "finish.not_finished": {
    "en": "Test not finished",
    "vi": "Bài kiểm tra chưa hoàn thành",
    "zh": "测试尚未完成",
    "es": "Prueba sin terminar"
   },
   "finish.progress": {
    "en": "You have answered %d of 55 alerts.",
    "vi": "Bạn đã trả lời %d/55 cảnh báo.",
    "zh": "你已回答 %d/55 个警报。",
    "es": "Ha respondido %d de 55 alertas."
   },
   "finish.please_continue": {
    "en": "Please continue the test and answer all 55 alerts.",
    "vi": "Vui lòng tiếp tục bài kiểm tra và trả lời đủ 55 cảnh báo.",
    "zh": "请继续测试，回答全部 55 个警报。",
    "es": "Continúe la prueba y responda las 55 alertas."
   },
   "finish.continue": {
    "en": "Continue the test",
    "vi": "Tiếp tục bài kiểm tra",
    "zh": "继续测试",
    "es": "Continuar la prueba"
   },
   "finish.last_step": {
    "en": "Last step: submit your results",
    "vi": "Bước cuối: gửi kết quả",
    "zh": "最后一步：提交结果",
    "es": "Último paso: envíe sus resultados"
   },
   "finish.all_answered": {
    "en": "You have answered all 55 alerts.",
    "vi": "Bạn đã trả lời đủ 55 cảnh báo.",
    "zh": "你已回答全部 55 个警报。",
    "es": "Ha respondido las 55 alertas."
   },
   "finish.complete_note": {
    "en": "The test is complete only after you submit your results.",
    "vi": "Bài kiểm tra chỉ hoàn tất sau khi bạn gửi kết quả.",
    "zh": "提交结果后，测试才算完成。",
    "es": "La prueba se completa solo cuando envía sus resultados."
   },
   "finish.your_code": {
    "en": "Your code",
    "vi": "Mã của bạn",
    "zh": "你的编号",
    "es": "Su código"
   },
   "finish.send_prompt": {
    "en": "Please submit your results to the research team.",
    "vi": "Vui lòng gửi kết quả cho nhóm nghiên cứu.",
    "zh": "请将你的结果提交给研究团队。",
    "es": "Envíe sus resultados al equipo de investigación."
   },
   "finish.send": {
    "en": "Submit results",
    "vi": "Gửi kết quả",
    "zh": "提交结果",
    "es": "Enviar resultados"
   },
   "finish.emailed": {
    "en": "Submitted. Thank you! You can close the app.",
    "vi": "Đã gửi. Cảm ơn bạn! Bạn có thể đóng ứng dụng.",
    "zh": "已提交。谢谢！你可以关闭此应用。",
    "es": "Enviado. ¡Gracias! Puede cerrar la aplicación."
   },
   "tests.intro": {
    "en": "Choose the tests to submit. The results go to %@.",
    "vi": "Chọn các bài kiểm tra cần gửi. Kết quả sẽ được gửi đến %@.",
    "zh": "选择要提交的测试。结果将发送到 %@。",
    "es": "Elija las pruebas que desea enviar. Los resultados se envían a %@."
   },
   "tests.complete": {
    "en": "Complete",
    "vi": "Đã hoàn thành",
    "zh": "已完成",
    "es": "Completa"
   },
   "tests.stopped": {
    "en": "Stopped after %d of 55 alerts",
    "vi": "Đã dừng sau %d/55 cảnh báo",
    "zh": "完成 %d/55 个警报后停止",
    "es": "Detenida tras %d de 55 alertas"
   },
   "tests.unfinished": {
    "en": "Not finished: %d of 55 alerts",
    "vi": "Chưa hoàn thành: %d/55 cảnh báo",
    "zh": "未完成：%d/55 个警报",
    "es": "Sin terminar: %d de 55 alertas"
   },
   "tests.sent": {
    "en": "Submitted",
    "vi": "Đã gửi",
    "zh": "已提交",
    "es": "Enviada"
   },
   "tests.not_sent": {
    "en": "Not submitted yet",
    "vi": "Chưa gửi",
    "zh": "尚未提交",
    "es": "Aún no enviada"
   },
   "tests.send": {
    "en": "Submit (%d)",
    "vi": "Gửi (%d)",
    "zh": "提交（%d）",
    "es": "Enviar (%d)"
   },
   "tests.delete": {
    "en": "Delete (%d)",
    "vi": "Xóa (%d)",
    "zh": "删除（%d）",
    "es": "Eliminar (%d)"
   },
   "tests.delete_confirm": {
    "en": "Delete the selected tests? Their results are removed from this iPhone and cannot be sent.",
    "vi": "Xóa các bài kiểm tra đã chọn? Kết quả của chúng sẽ bị xóa khỏi iPhone này và không thể gửi được nữa.",
    "zh": "要删除所选的测试吗？其结果将从此 iPhone 上删除，且无法再发送。",
    "es": "¿Eliminar las pruebas seleccionadas? Sus resultados se borran de este iPhone y no se podrán enviar."
   },
   "tests.delete_yes": {
    "en": "Delete",
    "vi": "Xóa",
    "zh": "删除",
    "es": "Eliminar"
   },
   "tests.again": {
    "en": "Take the whole test again",
    "vi": "Làm lại toàn bộ bài kiểm tra",
    "zh": "重新进行整个测试",
    "es": "Hacer toda la prueba de nuevo"
   },
   "tests.continue": {
    "en": "Continue the unfinished test",
    "vi": "Tiếp tục làm bài kiểm tra dang dở",
    "zh": "继续未完成的测试",
    "es": "Continuar la prueba sin terminar"
   },
   "tests.continue_note": {
    "en": "The test goes on from the first alert you have not answered, with the same code.",
    "vi": "Bài kiểm tra sẽ tiếp tục từ cảnh báo đầu tiên bạn chưa trả lời, với cùng mã của bạn.",
    "zh": "测试将从你尚未回答的第一个警报继续，编号不变。",
    "es": "La prueba continúa desde la primera alerta que no ha respondido, con el mismo código."
   },
   "tests.empty": {
    "en": "There are no tests on this iPhone.",
    "vi": "Không có bài kiểm tra nào trên iPhone này.",
    "zh": "此 iPhone 上没有测试。",
    "es": "No hay pruebas en este iPhone."
   },
   "tests.list": {
    "en": "Tests",
    "vi": "Bài kiểm tra",
    "zh": "测试",
    "es": "Pruebas"
   },
   "tests.select_all": {
    "en": "Select all",
    "vi": "Chọn tất cả",
    "zh": "全选",
    "es": "Seleccionar todo"
   },
   "tests.deselect_all": {
    "en": "Deselect all",
    "vi": "Bỏ chọn tất cả",
    "zh": "取消全选",
    "es": "Deseleccionar todo"
   },
   "tests.email_body": {
    "en": "My Alert Recognition Test results are attached. Code: %@",
    "vi": "Tôi gửi kèm kết quả Bài kiểm tra nhận biết cảnh báo của tôi. Mã: %@",
    "zh": "附件是我的警报识别测试结果。编号：%@",
    "es": "Adjunto mis resultados de la Prueba de reconocimiento de alertas. Código: %@"
   },
   "test.name": {
    "en": "Alert Recognition Test",
    "vi": "Bài kiểm tra nhận biết cảnh báo",
    "zh": "警报识别测试",
    "es": "Prueba de reconocimiento de alertas"
   },
   "home.subtitle": {
    "en": "About 20 minutes. You need earphones or headphones.",
    "vi": "Khoảng 20 phút. Bạn cần có tai nghe.",
    "zh": "约 20 分钟。需要使用耳机。",
    "es": "Unos 20 minutos. Necesita audífonos o auriculares."
   },
   "home.your_tests": {
    "en": "Your tests",
    "vi": "Bài kiểm tra của bạn",
    "zh": "你的测试",
    "es": "Sus pruebas"
   },
   "study.how_title": {
    "en": "How it works",
    "vi": "Cách thực hiện",
    "zh": "测试说明",
    "es": "Cómo funciona"
   },
   "study.how_2": {
    "en": "A %d-second countdown comes before each alert. Tap Next if you are ready sooner.",
    "vi": "Trước mỗi cảnh báo có %d giây đếm ngược. Nếu đã sẵn sàng sớm hơn, hãy chạm nút Tiếp theo.",
    "zh": "每个警报出现前有 %d 秒倒计时。如果已经准备好，可以轻点“下一个”提前开始。",
    "es": "Antes de cada alerta hay una cuenta regresiva de %d segundos. Si quiere empezar antes, toque Siguiente."
   },
   "study.how_4": {
    "en": "Then answer two questions: which hazard it is, and how it is moving.",
    "vi": "Sau đó trả lời hai câu hỏi: đó là mối nguy nào và nó đang di chuyển như thế nào.",
    "zh": "然后回答两个问题：是哪种危险，以及它如何移动。",
    "es": "Luego responda dos preguntas: qué peligro es y cómo se mueve."
   },
   "study.how_5": {
    "en": "You start with %d practice alerts, one of each type. After each one, you see if you were right.",
    "vi": "Bạn bắt đầu với %d cảnh báo luyện tập, mỗi loại một cảnh báo. Sau mỗi cảnh báo luyện tập, bạn sẽ biết mình trả lời đúng hay sai.",
    "zh": "先进行 %d 次练习，每种警报类型一次。每次练习后会显示你是否答对。",
    "es": "Primero recibirá %d alertas de práctica, una de cada tipo. Después de cada una, verá si respondió bien."
   },
   "study.which_hazard": {
    "en": "Which hazard?",
    "vi": "Mối nguy nào?",
    "zh": "哪种危险？",
    "es": "¿Qué peligro?"
   },
   "study.which_direction": {
    "en": "Which direction?",
    "vi": "Hướng di chuyển nào?",
    "zh": "朝哪个方向移动？",
    "es": "¿Qué dirección?"
   },
   "study.done": {
    "en": "Finished. Thank you!",
    "vi": "Đã hoàn thành. Cảm ơn bạn!",
    "zh": "已完成，谢谢！",
    "es": "Terminado. ¡Gracias!"
   },
   "study.answer_button": {
    "en": "Answer",
    "vi": "Trả lời",
    "zh": "回答",
    "es": "Responder"
   },
   "preview.play": {
    "en": "Play again",
    "vi": "Phát lại",
    "zh": "再播放一次",
    "es": "Reproducir de nuevo"
   },
   "study.pause": {
    "en": "Pause",
    "vi": "Tạm dừng",
    "zh": "暂停",
    "es": "Pausar"
   },
   "study.resume": {
    "en": "Resume",
    "vi": "Tiếp tục",
    "zh": "继续",
    "es": "Reanudar"
   },
   "study.stop": {
    "en": "Stop test",
    "vi": "Dừng bài kiểm tra",
    "zh": "停止测试",
    "es": "Detener la prueba"
   },
   "study.stop_confirm": {
    "en": "Stop the test? Your answers so far are kept.",
    "vi": "Dừng bài kiểm tra? Các câu trả lời đã có vẫn được giữ lại.",
    "zh": "停止测试？已有的回答会保留。",
    "es": "¿Detener la prueba? Las respuestas dadas hasta ahora se conservan."
   },
   "study.cancel": {
    "en": "Cancel",
    "vi": "Hủy",
    "zh": "取消",
    "es": "Cancelar"
   },
   "study.close": {
    "en": "Close",
    "vi": "Đóng",
    "zh": "关闭",
    "es": "Cerrar"
   },
   "study.practice": {
    "en": "Practice",
    "vi": "Luyện tập",
    "zh": "练习",
    "es": "Práctica"
   },
   "study.correct": {
    "en": "Correct",
    "vi": "Đúng",
    "zh": "正确",
    "es": "Correcto"
   },
   "study.size_adjust": {
    "en": "Fine-tune size",
    "vi": "Tinh chỉnh kích thước",
    "zh": "微调大小",
    "es": "Ajuste fino del tamaño"
   },
   "size.hint_screen": {
    "en": "Choose your Apple Watch. If you are wearing it, hold it next to the screen and change the size until the alert is as large as your watch screen. If not, leave it at 100%.",
    "vi": "Chọn Apple Watch của bạn. Nếu bạn đang đeo đồng hồ, hãy đặt nó cạnh màn hình và chỉnh kích thước cho đến khi cảnh báo lớn bằng màn hình đồng hồ. Nếu không, hãy để ở 100%.",
    "zh": "选择你的 Apple Watch。如果你戴着它，请把手表放在屏幕旁边，调整大小，直到警报与手表屏幕一样大。如果没有，请保持 100%。",
    "es": "Elija su Apple Watch. Si lo lleva puesto, colóquelo junto a la pantalla y cambie el tamaño hasta que la alerta sea tan grande como la pantalla del reloj. Si no, déjelo en 100 %."
   },
   "finish.emailed_page": {
    "en": "Sent. Thank you! You can close this page.",
    "vi": "Đã gửi. Cảm ơn bạn! Bạn có thể đóng trang này.",
    "zh": "已发送。谢谢！你可以关闭此页面。",
    "es": "Enviado. ¡Gracias! Puede cerrar esta página."
   },
   "finish.attach_send": {
    "en": "Your email app is open. Attach the saved file, then tap Send. Thank you!",
    "vi": "Ứng dụng email đã mở. Hãy đính kèm tệp đã lưu rồi chạm nút Gửi. Cảm ơn bạn!",
    "zh": "电子邮件应用已打开。请附上已保存的文件，然后轻点“发送”。谢谢！",
    "es": "Su aplicación de correo está abierta. Adjunte el archivo guardado y toque Enviar. ¡Gracias!"
   },
   "finish.contact": {
    "en": "If you have any questions, please contact Tin Duong at tind@clemson.edu.",
    "vi": "Nếu bạn có câu hỏi, vui lòng liên hệ Tin Duong qua email tind@clemson.edu.",
    "zh": "如有任何疑问，请联系 Tin Duong（tind@clemson.edu）。",
    "es": "Si tiene alguna pregunta, comuníquese con Tin Duong en tind@clemson.edu."
   },
   "language.note_qualtrics": {
    "en": "Choose your language from the menu at the top of this page, then continue with the arrow button.",
    "vi": "Chọn ngôn ngữ của bạn trong menu ở đầu trang này, rồi bấm nút mũi tên để tiếp tục.",
    "zh": "请在本页顶部的菜单中选择语言，然后点击箭头按钮继续。",
    "es": "Elija su idioma en el menú de la parte superior de esta página y luego continúe con el botón de flecha."
   },
   "study.progress_practice": {
    "en": "Practice %d of %d · %@",
    "vi": "Luyện tập %d/%d · %@",
    "zh": "练习 %d/%d · %@",
    "es": "Práctica %d de %d · %@"
   },
   "study.progress_test": {
    "en": "Alert %d of %d",
    "vi": "Cảnh báo %d/%d",
    "zh": "第 %d/%d 个警报",
    "es": "Alerta %d de %d"
   },
   "study.practice_note": {
    "en": "%d alerts, one of each type",
    "vi": "%d cảnh báo, mỗi loại một cảnh báo",
    "zh": "%d 个警报，每种类型一个",
    "es": "%d alertas, una de cada tipo"
   },
   "study.main_note": {
    "en": "%d alerts. The alert types come in random order.",
    "vi": "%d cảnh báo. Các loại cảnh báo xuất hiện theo thứ tự ngẫu nhiên.",
    "zh": "%d 个警报，警报类型按随机顺序出现。",
    "es": "%d alertas. Los tipos de alerta aparecen en orden aleatorio."
   },
   "study.rest": {
    "en": "Short break",
    "vi": "Nghỉ giải lao",
    "zh": "短暂休息",
    "es": "Descanso breve"
   },
   "study.remaining": {
    "en": "%d alerts left. Tap Begin when you are ready.",
    "vi": "Còn %d cảnh báo. Hãy chạm nút Bắt đầu khi bạn sẵn sàng.",
    "zh": "还剩 %d 个警报。准备好后请轻点“开始”。",
    "es": "Quedan %d alertas. Toque Comenzar cuando quiera continuar."
   },
   "study.main": {
    "en": "Main test",
    "vi": "Kiểm tra chính thức",
    "zh": "正式测试",
    "es": "Prueba principal"
   },
   "appearance.note_qualtrics": {
    "en": "Choose how the alerts look.",
    "vi": "Chọn cách hiển thị các cảnh báo.",
    "zh": "选择警报的外观。",
    "es": "Elija cómo se ven las alertas."
   }
  }
 },
 "consistency_rules": {
  "hazard_labels": "Answer buttons, sound-check choices and practice feedback all use the answer labels: BACKUP ALARM, INTELLICONE, SONOBLASTER, TRAFFIC GUARD, and the localized verbal-warning name (StudyText.hazardLabel).",
  "direction_labels": "The direction words on one line (StudyText.directionWords); buttons may wrap naturally.",
  "questions_timing": "Taps in the first 0.3 s of the questions page are ignored; the answer is taken as soon as both are chosen; practice feedback shows for 2.5 s with no button.",
  "sound_check": "Title, two numbered steps, Play (then 'Play again'), question 'Which alarm did you hear?', wrong 'Not quite. Listen again.', right 'Correct. You can hear the voice.' (participant_texts).",
  "how_it_works": "Its own step after the sound check and before the test, with test.how_1, study.how_2, test.how_3, study.how_4, study.how_5 and test.how_headphones.",
  "study_info": "language = the app code (en, vi, zh-Hans, es-419); q2_role = 'not_asked' for students; app_or_page_version on every platform; times in local time with time_zone recorded (Qualtrics: UTC, recorded as time_zone 'UTC').",
  "css_px_per_inch": "Web and Qualtrics: 163 on touch devices (pointer: coarse), 96 on computers.",
  "sent_claims": "Only say 'Sent' when the email was really sent (Mail reports sent, or the server answered ok). Share sheet or a mailto link: say finish.attach_send."
 }
};
