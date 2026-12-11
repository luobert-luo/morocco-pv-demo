// Source: supplied demo JSON and the document’s §6.
const DEMO = {
  "demo_account": {
    "username": "demo",
    "password": "demo",
    "display_name": {
      "zh": "演示销售",
      "fr": "Commercial démo",
      "ar": "مندوب مبيعات تجريبي",
      "en": "Demo sales representative"
    },
    "role": "sales"
  },
  "labels": {
    "demo_badge": {
      "zh": "演示数据",
      "fr": "Données de démonstration",
      "ar": "بيانات تجريبية",
      "en": "Demo data"
    },
    "sample_text_badge": {
      "zh": "示例文本，非法律文本",
      "fr": "Texte d'exemple, sans valeur juridique",
      "ar": "نص تجريبي، ليس نصًا قانونيًا",
      "en": "Sample text with no legal effect"
    },
    "mock_recognition_badge": {
      "zh": "识别结果为预先写好的示例，未接入真实 AI",
      "fr": "Résultat d'exemple préparé à l'avance, sans IA réelle",
      "ar": "نتيجة مثال معدة مسبقًا، دون ذكاء اصطناعي حقيقي",
      "en": "The recognition results are preset examples. This demo does not use AI."
    },
    "example_price_badge": {
      "zh": "示例电价，非摩洛哥真实电价",
      "fr": "Tarif d'exemple, pas le tarif réel marocain",
      "ar": "تعرفة تجريبية، وليست التعرفة المغربية الحقيقية",
      "en": "Sample electricity rate (not an actual Moroccan rate)"
    }
  },
  "customer": {
    "customer_id": "DEMO-C-001",
    "name": {
      "zh": "示例客户 一",
      "fr": "Client exemple n°1",
      "ar": "الزبون المثال رقم 1",
      "en": "Sample Customer One"
    },
    "city": {
      "zh": "示例城市",
      "fr": "Ville exemple",
      "ar": "مدينة مثال",
      "en": "Sample City"
    },
    "address": {
      "zh": "示例街道 12 号（示例）",
      "fr": "12 rue Exemple (exemple)",
      "ar": "12 شارع مثال (مثال)",
      "en": "12 Sample Street (example)"
    },
    "phone": "+212 6 00 00 00 00",
    "language_preferred": "fr",
    "housing_type": "detached_house",
    "roof_type": "flat",
    "tenure": "owner",
    "supply_phase": "single_phase",
    "location_demo": {
      "lat": null,
      "lon": null,
      "note": "demo 不读取真实定位；地图定位以“示例位置”占位显示"
    }
  },
  "consent": {
    "text_version": "DEMO-CONSENT-v0.1",
    "default_checked": false,
    "controller_placeholder": "[Raison sociale / 公司名称]（示例占位，未定控制者主体，M0-02 C11）",
    "required_items": [
      "contact_and_address"
    ],
    "items": [
      {
        "id": "audio",
        "required": false,
        "if_declined": {
          "zh": "改用文字记录，不录音",
          "fr": "Saisie écrite, pas d'enregistrement",
          "ar": "إدخال كتابي، دون تسجيل",
          "en": "Take written notes without recording."
        }
      },
      {
        "id": "photos",
        "required": false,
        "if_declined": {
          "zh": "改用手工填写尺寸，方案精度降低",
          "fr": "Dimensions saisies à la main, précision réduite",
          "ar": "إدخال الأبعاد يدويًا، بدقة أقل",
          "en": "Enter measurements manually. The proposal will be less precise."
        }
      },
      {
        "id": "location",
        "required": false,
        "if_declined": {
          "zh": "只记录所在市镇",
          "fr": "Seule la commune est enregistrée",
          "ar": "يُسجَّل اسم الجماعة فقط",
          "en": "Record only the municipality."
        }
      },
      {
        "id": "bills",
        "required": false,
        "if_declined": {
          "zh": "改用客户口述月用电量",
          "fr": "Consommation mensuelle déclarée par le client",
          "ar": "الاستهلاك الشهري حسب تصريح الزبون",
          "en": "Use the customer's reported monthly electricity use."
        }
      },
      {
        "id": "ai_and_us_transfer",
        "required": false,
        "if_declined": {
          "zh": "只用手工录入",
          "fr": "Saisie manuelle uniquement",
          "ar": "إدخال يدوي فقط",
          "en": "Enter details manually."
        },
        "demo_behavior": "demo 不接 AI；即使勾选也不发送任何数据"
      },
      {
        "id": "marketing_recontact",
        "required": false,
        "if_declined": {
          "zh": "不做回访联系",
          "fr": "Pas de recontact",
          "ar": "لا تتم إعادة التواصل",
          "en": "Do not contact the customer for follow-up."
        }
      }
    ],
    "recording_rules_note": "录音需征得所有在场说话人同意；禁止拍人和拍身份证（来源：NETI 研判 §3.1，法律适用由 NETI 负责）"
  },
  "interview": {
    "questions": [
      {
        "id": "q1",
        "topic": "goal_priority",
        "type": "single_choice",
        "options": [
          "save_money",
          "backup",
          "balanced"
        ],
        "sample_answer": "backup"
      },
      {
        "id": "q2",
        "topic": "monthly_bill",
        "type": "number_or_choice",
        "sample_answer": {
          "monthly_bill_mad": 950,
          "knowledge": "客户口述"
        }
      },
      {
        "id": "q3",
        "topic": "outage",
        "type": "two_fields",
        "sample_answer": {
          "frequency_per_month": 4,
          "typical_duration_hours": 2
        }
      },
      {
        "id": "q4",
        "topic": "critical_loads",
        "type": "multi_select",
        "options": [
          "fridge",
          "lights",
          "router",
          "tv",
          "water_pump",
          "freezer",
          "other"
        ],
        "sample_answer": [
          "fridge",
          "lights",
          "router",
          "tv"
        ]
      },
      {
        "id": "q5",
        "topic": "backup_hours",
        "type": "single_choice",
        "options": [
          "h2",
          "h4",
          "h8",
          "unknown"
        ],
        "sample_answer": "h4"
      },
      {
        "id": "q6",
        "topic": "budget",
        "type": "range_choice",
        "options": [
          "under_40k",
          "40k_80k",
          "above_80k",
          "unknown"
        ],
        "sample_answer": "40k_80k"
      },
      {
        "id": "q7",
        "topic": "timing_and_expansion",
        "type": "two_fields",
        "sample_answer": {
          "timing": "within_3_months",
          "future_expansion": "maybe_ev_charger"
        }
      },
      {
        "id": "q8",
        "topic": "constraints",
        "type": "multi_select_or_text",
        "options": [
          "no_roof_access",
          "shared_roof",
          "rented",
          "none",
          "other"
        ],
        "sample_answer": [
          "none"
        ]
      }
    ],
    "exit_options": [
      "unknown",
      "ask_later",
      "not_obtainable"
    ],
    "summary_sample": {
      "zh": "客户更看重停电保障；每月电费约 950 MAD（口述）；每月约停电 4 次、每次约 2 小时；需保障冰箱、照明、路由器、电视，约 4 小时；预算 4万–8万 MAD；3 个月内考虑实施。",
      "fr": "Le client privilégie la continuité en cas de coupure ; facture mensuelle d'environ 950 MAD (déclarée) ; environ 4 coupures par mois, d'environ 2 h ; charges à maintenir : réfrigérateur, éclairage, routeur, TV, pendant environ 4 h ; budget 40 000–80 000 MAD ; réalisation envisagée sous 3 mois.",
      "ar": "الزبون يعطي الأولوية لاستمرار التغذية عند انقطاع الكهرباء؛ الفاتورة الشهرية حوالي 950 درهم (حسب التصريح)؛ حوالي 4 انقطاعات شهريًا، مدة كل منها حوالي ساعتين؛ الأحمال المطلوب استمرارها: الثلاجة، الإنارة، الراوتر، التلفاز، لمدة حوالي 4 ساعات؛ الميزانية 40,000–80,000 درهم؛ التنفيذ متوقع خلال 3 أشهر.",
      "en": "The customer prioritizes backup power. They report a monthly bill of about 950 MAD and about 4 outages per month, each lasting about 2 hours. They want to keep the fridge, lights, router and TV running for about 4 hours. Budget: 40,000–80,000 MAD. They are considering installation within 3 months."
    }
  },
  "survey": {
    "steps": [
      {
        "id": "s1",
        "shot": "roof_overview",
        "required": true,
        "sample_image": "samples/roof_overview.svg"
      },
      {
        "id": "s2",
        "shot": "roof_direction_or_obstacles",
        "required": true,
        "sample_image": "samples/roof_obstacles.svg"
      },
      {
        "id": "s3",
        "shot": "meter_and_panel_exterior",
        "required": true,
        "sample_image": "samples/meter_exterior.svg"
      },
      {
        "id": "s4",
        "shot": "inverter_or_battery_location",
        "required": false,
        "sample_image": "samples/equipment_location.svg"
      },
      {
        "id": "s5",
        "shot": "cable_path",
        "required": false,
        "sample_image": "samples/cable_path.svg"
      }
    ],
    "exit_options": [
      "unknown",
      "not_obtainable",
      "needs_engineer"
    ],
    "safety_note": {
      "zh": "只拍销售能安全拍到的内容；需要登高、开箱的项目转为工程人员任务。",
      "fr": "Ne photographiez que ce qui est accessible en sécurité ; ce qui exige de monter ou d'ouvrir un coffret est confié à un technicien.",
      "ar": "صوّر فقط ما يمكن تصويره بأمان؛ ما يتطلب الصعود أو فتح اللوحة يُحال إلى تقني.",
      "en": "Photograph only what you can safely reach. Refer any work at height or involving opening electrical enclosures to a technician."
    },
    "privacy_note": {
      "zh": "不要拍到人和身份证。",
      "fr": "Ne photographiez ni personnes ni carte d'identité.",
      "ar": "لا تصوّر الأشخاص ولا بطاقة التعريف الوطنية.",
      "en": "Keep people and ID cards out of photos."
    }
  },
  "bill": {
    "sample_image": "samples/bill_sample.svg",
    "fields": [
      {
        "id": "supplier",
        "type": "text",
        "unit": null,
        "preset_value": "示例供电方",
        "confidence_demo": 0.96,
        "editable": true
      },
      {
        "id": "contract_no",
        "type": "text",
        "unit": null,
        "preset_value": "EX-000123",
        "confidence_demo": 0.93,
        "editable": true
      },
      {
        "id": "meter_no",
        "type": "text",
        "unit": null,
        "preset_value": "MTR-EX-7788",
        "confidence_demo": 0.91,
        "editable": true
      },
      {
        "id": "period_start",
        "type": "date",
        "unit": null,
        "preset_value": "2026-09-01",
        "confidence_demo": 0.95,
        "editable": true
      },
      {
        "id": "period_end",
        "type": "date",
        "unit": null,
        "preset_value": "2026-09-30",
        "confidence_demo": 0.95,
        "editable": true
      },
      {
        "id": "energy_kwh",
        "type": "number",
        "unit": "kWh",
        "preset_value": 612,
        "confidence_demo": 0.97,
        "editable": true
      },
      {
        "id": "amount_mad",
        "type": "decimal",
        "unit": "MAD",
        "preset_value": 1085.4,
        "confidence_demo": 0.94,
        "editable": true,
        "note": "示例金额，不是摩洛哥真实电价计算结果"
      },
      {
        "id": "supply_type",
        "type": "enum",
        "unit": null,
        "preset_value": "single_phase",
        "confidence_demo": 0.72,
        "editable": true,
        "note": "低置信度示例：界面要提示“请核对”"
      }
    ],
    "recognition_status": "示例识别，候选值；未人工确认前不算已确认",
    "confirm_action_required": true
  },
  "proposal": {
    "status_label": {
      "zh": "初步·演示",
      "fr": "Préliminaire · démo",
      "ar": "أولي · تجريبي",
      "en": "Preliminary · Demo"
    },
    "options": [
      {
        "id": "opt_pv_only",
        "name": {
          "zh": "方案一：仅光伏",
          "fr": "Option 1 : photovoltaïque seul",
          "ar": "الخيار 1: طاقة شمسية فقط",
          "en": "Option 1: Solar only"
        },
        "pv_kwp": 4.0,
        "battery_kwh": 0,
        "annual_generation_kwh": 6400,
        "estimated_annual_saving_mad": 5200,
        "backup_hours_estimate": 0,
        "note": "【示例数据】"
      },
      {
        "id": "opt_balanced",
        "name": {
          "zh": "方案二：光储均衡",
          "fr": "Option 2 : solaire + stockage équilibré",
          "ar": "الخيار 2: شمسي مع تخزين متوازن",
          "en": "Option 2: Balanced solar and battery storage"
        },
        "pv_kwp": 5.0,
        "battery_kwh": 10.0,
        "annual_generation_kwh": 8000,
        "estimated_annual_saving_mad": 7600,
        "backup_hours_estimate": 4.0,
        "note": "【示例数据】默认展示此方案"
      },
      {
        "id": "opt_backup",
        "name": {
          "zh": "方案三：备电优先",
          "fr": "Option 3 : priorité secours",
          "ar": "الخيار 3: أولوية الاحتياط",
          "en": "Option 3: Backup power first"
        },
        "pv_kwp": 5.0,
        "battery_kwh": 15.0,
        "annual_generation_kwh": 8000,
        "estimated_annual_saving_mad": 7900,
        "backup_hours_estimate": 6.5,
        "note": "【示例数据】"
      }
    ],
    "default_option": "opt_balanced",
    "assumptions": [
      {
        "zh": "负荷来自示例账单与访谈，为估计值。",
        "fr": "La consommation provient d'une facture d'exemple et de l'entretien : valeur estimée.",
        "ar": "الاستهلاك مأخوذ من فاتورة مثال والمقابلة: قيمة تقديرية.",
        "en": "Loads are estimated from the sample bill and interview."
      },
      {
        "zh": "电价为示例电价，非摩洛哥真实电价。",
        "fr": "Tarif d'exemple, pas le tarif réel marocain.",
        "ar": "تعرفة تجريبية، وليست التعرفة المغربية الحقيقية.",
        "en": "The electricity rate is an example. It does not represent an actual Moroccan rate."
      },
      {
        "zh": "暂不计余电收入；低压余电目前没有官方收购价，不承诺可以向电网送电。",
        "fr": "Aucun revenu de surplus n'est compté ; il n'existe pas aujourd'hui de tarif officiel d'achat du surplus en basse tension, et aucune injection au réseau n'est promise.",
        "ar": "لا يُحتسب أي دخل من الفائض؛ لا توجد حاليًا تعرفة رسمية لشراء الفائض في الجهد المنخفض، ولا يُوعد بإمكانية الحقن في الشبكة.",
        "en": "The estimate excludes income from surplus electricity. There is currently no official buyback rate for low-voltage surplus, and export to the grid is not guaranteed."
      },
      {
        "zh": "备电时长为示例估计，取决于关键负荷和初始电量，不是承诺。",
        "fr": "La durée de secours est une estimation d'exemple, dépendant des charges essentielles et de l'état de charge initial ; ce n'est pas un engagement.",
        "ar": "مدة الاحتياط تقدير تجريبي يعتمد على الأحمال الأساسية ومستوى الشحن الأولي؛ وليست التزامًا.",
        "en": "Backup duration is an illustrative estimate. It depends on critical loads and the battery's starting charge and is not guaranteed."
      }
    ],
    "premises_limitations": [
      {
        "zh": "低于 11 kW 的低压并网自发自用设施需先向配网运营商申报，签了并网相关协议后才能开工。（来源：NETI 研判 §4.3；适用细节【待核实，需 NETI 确认】）",
        "fr": "Une installation d'autoproduction raccordée en basse tension de moins de 11 kW doit d'abord être déclarée au gestionnaire du réseau de distribution. (source : NETI §4.3 ; détails【待核实】)",
        "ar": "منشأة الإنتاج الذاتي المرتبطة بشبكة الجهد المنخفض بقدرة أقل من 11 كيلوواط يجب التصريح بها أولًا لدى مسير شبكة التوزيع. (المصدر: NETI §4.3؛ التفاصيل【بانتظار التحقق】)",
        "en": "Before work can begin on a grid-connected, low-voltage self-consumption system below 11 kW, notify the distribution network operator and sign the applicable grid connection agreements. (Source: NETI assessment §4.3. Applicability details [To be verified with NETI].)"
      },
      {
        "zh": "本页面是售前初步可研，不是工程设计，不替代结构承载确认和施工签章。",
        "fr": "Cette page est une étude préliminaire avant-vente, pas une conception d'ingénierie.",
        "ar": "هذه الصفحة دراسة أولية قبل البيع، وليست تصميمًا هندسيًا.",
        "en": "This page provides a preliminary sales assessment, not an engineering design. Structural load capacity must still be checked and construction signed off."
      }
    ]
  },
  "quote": {
    "quote_no": "DEMO-Q-0001",
    "quote_status": {
      "zh": "预算报价（演示）",
      "fr": "Devis estimatif (démo)",
      "ar": "عرض سعر تقديري (تجريبي)",
      "en": "Budget quote (demo)"
    },
    "currency": "MAD",
    "for_option": "opt_balanced",
    "issue_date_demo": "2026-12-11",
    "valid_days_placeholder": 30,
    "valid_days_note": "占位值，来自 Nora 问题清单 Q-30，待用户确认",
    "lines": [
      {
        "id": "l1",
        "item": {
          "zh": "光伏组件 5.0 kWp（示例）",
          "fr": "Modules PV 5,0 kWc (exemple)",
          "ar": "ألواح شمسية 5.0 كيلوواط ذروة (مثال)",
          "en": "Solar panels, 5.0 kWp (sample)"
        },
        "qty": 1,
        "unit": "lot",
        "unit_price_mad": 22000,
        "amount_mad": 22000
      },
      {
        "id": "l2",
        "item": {
          "zh": "混合逆变器（示例）",
          "fr": "Onduleur hybride (exemple)",
          "ar": "عاكس هجين (مثال)",
          "en": "Hybrid inverter (sample)"
        },
        "qty": 1,
        "unit": "pc",
        "unit_price_mad": 14000,
        "amount_mad": 14000
      },
      {
        "id": "l3",
        "item": {
          "zh": "储能电池 10 kWh（示例）",
          "fr": "Batterie 10 kWh (exemple)",
          "ar": "بطارية 10 كيلوواط ساعة (مثال)",
          "en": "Storage battery, 10 kWh (sample)"
        },
        "qty": 1,
        "unit": "pc",
        "unit_price_mad": 28000,
        "amount_mad": 28000
      },
      {
        "id": "l4",
        "item": {
          "zh": "支架与安装辅材（示例）",
          "fr": "Structures et accessoires (exemple)",
          "ar": "هياكل وملحقات التركيب (مثال)",
          "en": "Mounting hardware and installation materials (sample)"
        },
        "qty": 1,
        "unit": "lot",
        "unit_price_mad": 6000,
        "amount_mad": 6000
      },
      {
        "id": "l5",
        "item": {
          "zh": "安装与调试（示例）",
          "fr": "Installation et mise en service (exemple)",
          "ar": "التركيب والتشغيل (مثال)",
          "en": "Installation and commissioning (sample)"
        },
        "qty": 1,
        "unit": "lot",
        "unit_price_mad": 8000,
        "amount_mad": 8000
      }
    ],
    "subtotal_mad": 78000,
    "tax_line": {
      "label": {
        "zh": "税费（示例，未确认）",
        "fr": "Taxes (exemple, non confirmées)",
        "ar": "ضرائب (مثال، غير مؤكدة)",
        "en": "Taxes and fees (sample, unconfirmed)"
      },
      "amount_mad": null,
      "note": "真实税费【待核实】，demo 不计算、不显示为已含税"
    },
    "total_mad": 78000,
    "total_note": "总额 = 各行合计，不含税费；示例数据",
    "not_sent_note": {
      "zh": "演示环境不会向真实客户发送任何报价。",
      "fr": "L'environnement de démonstration n'envoie aucun devis à un client réel.",
      "ar": "بيئة العرض لا ترسل أي عرض سعر إلى زبون حقيقي.",
      "en": "This demo does not send quotes to real customers."
    }
  },
  "localization": {
    "languages": [
      "zh",
      "fr",
      "ar"
    ],
    "rtl_languages": [
      "ar"
    ],
    "number_style_ar": "默认西方数字 0-9（占位，待用户确认，问题清单 Q-26）",
    "money_format_example": "78 000,00 MAD（示例格式，最终格式待 Fina/用户确认）"
  },
  "timezone": "Africa/Casablanca"
};
const LABELS = {
  "app.title": {
    "zh": "摩洛哥光储演示",
    "fr": "Démo solaire + stockage Maroc",
    "ar": "عرض تجريبي للطاقة الشمسية والتخزين - المغرب",
    "en": "Morocco Solar and Battery Storage Demo"
  },
  "banner.demo": {
    "zh": "演示",
    "fr": "Démo",
    "ar": "عرض تجريبي",
    "en": "Demo"
  },
  "badge.demo_data": {
    "zh": "演示数据",
    "fr": "Données de démonstration",
    "ar": "بيانات تجريبية",
    "en": "Demo data"
  },
  "badge.sample_text": {
    "zh": "示例文本，非法律文本",
    "fr": "Texte d'exemple, sans valeur juridique",
    "ar": "نص تجريبي، ليس نصًا قانونيًا",
    "en": "Sample text with no legal effect"
  },
  "badge.mock_ocr": {
    "zh": "识别结果为预先写好的示例，未接入真实 AI",
    "fr": "Résultat d'exemple préparé à l'avance, sans IA réelle",
    "ar": "نتيجة مثال معدة مسبقًا، دون ذكاء اصطناعي حقيقي",
    "en": "The recognition results are preset examples. This demo does not use AI."
  },
  "badge.example_price": {
    "zh": "示例电价，非摩洛哥真实电价",
    "fr": "Tarif d'exemple, pas le tarif réel marocain",
    "ar": "تعرفة تجريبية، وليست التعرفة المغربية الحقيقية",
    "en": "Sample electricity rate (not an actual Moroccan rate)"
  },
  "common.next": {
    "zh": "下一步",
    "fr": "Suivant",
    "ar": "التالي",
    "en": "Next"
  },
  "common.back": {
    "zh": "上一步",
    "fr": "Précédent",
    "ar": "السابق",
    "en": "Back"
  },
  "common.unknown": {
    "zh": "不知道",
    "fr": "Je ne sais pas",
    "ar": "لا أعرف",
    "en": "Don't know"
  },
  "common.ask_later": {
    "zh": "稍后问",
    "fr": "Demander plus tard",
    "ar": "السؤال لاحقًا",
    "en": "Ask later"
  },
  "common.not_obtainable": {
    "zh": "现场无法取得",
    "fr": "Impossible à obtenir sur place",
    "ar": "يتعذر الحصول عليه في الموقع",
    "en": "Unavailable on site"
  },
  "common.needs_engineer": {
    "zh": "需工程人员处理",
    "fr": "À confier à un technicien",
    "ar": "يحتاج إلى تقني",
    "en": "Refer to a technician"
  },
  "common.pending": {
    "zh": "待补充",
    "fr": "À compléter",
    "ar": "بانتظار الاستكمال",
    "en": "To be completed"
  },
  "common.restart": {
    "zh": "重新开始演示",
    "fr": "Recommencer la démo",
    "ar": "إعادة العرض التجريبي",
    "en": "Restart demo"
  },
  "common.offline": {
    "zh": "离线：演示在本机运行，不需要网络",
    "fr": "Hors ligne : la démo fonctionne sur l'appareil, sans réseau",
    "ar": "غير متصل: يعمل العرض على الجهاز دون شبكة",
    "en": "Offline: this demo runs on your device without an internet connection"
  },
  "step.progress": {
    "zh": "第 {n} 步 / 共 6 步",
    "fr": "Étape {n} / 6",
    "ar": "الخطوة {n} من 6",
    "en": "Step {n} of 6"
  },
  "login.title": {
    "zh": "销售登录",
    "fr": "Connexion commercial",
    "ar": "تسجيل دخول مندوب المبيعات",
    "en": "Sales sign-in"
  },
  "login.language": {
    "zh": "选择语言",
    "fr": "Choisir la langue",
    "ar": "اختر اللغة",
    "en": "Choose language"
  },
  "login.username": {
    "zh": "账号",
    "fr": "Identifiant",
    "ar": "اسم المستخدم",
    "en": "Username"
  },
  "login.password": {
    "zh": "密码",
    "fr": "Mot de passe",
    "ar": "كلمة المرور",
    "en": "Password"
  },
  "login.submit": {
    "zh": "登录",
    "fr": "Se connecter",
    "ar": "تسجيل الدخول",
    "en": "Sign in"
  },
  "login.error": {
    "zh": "账号或密码不正确",
    "fr": "Identifiant ou mot de passe incorrect",
    "ar": "اسم المستخدم أو كلمة المرور غير صحيحة",
    "en": "Incorrect username or password"
  },
  "login.demo_hint": {
    "zh": "演示账号：demo / demo",
    "fr": "Compte démo : demo / demo",
    "ar": "حساب تجريبي: demo / demo",
    "en": "Demo account: demo / demo"
  },
  "login.no_real_data": {
    "zh": "本演示使用示例数据，请勿输入真实客户信息。",
    "fr": "Cette démo utilise des données d'exemple ; n'y saisissez pas de vraies informations client.",
    "ar": "يستخدم هذا العرض بيانات مثال؛ لا تُدخل معلومات حقيقية عن الزبائن.",
    "en": "This demo uses sample data. Do not enter real customer information."
  },
  "consent.title": {
    "zh": "客户同意说明",
    "fr": "Information et consentement du client",
    "ar": "إعلام الزبون وموافقته",
    "en": "Customer information and consent"
  },
  "consent.item.audio": {
    "zh": "同意录音（需所有在场人同意）",
    "fr": "Enregistrement audio (accord de toutes les personnes présentes requis)",
    "ar": "تسجيل صوتي (يتطلب موافقة جميع الحاضرين)",
    "en": "Audio recording (everyone present must agree)"
  },
  "consent.item.photos": {
    "zh": "同意拍摄屋顶、电表和设备照片（不拍人）",
    "fr": "Photos de la toiture, du compteur et des équipements (aucune personne)",
    "ar": "صور السطح والعداد والمعدات (دون أشخاص)",
    "en": "Photos of the roof, meter and equipment (no people)"
  },
  "consent.item.location": {
    "zh": "同意采集精确位置",
    "fr": "Localisation précise",
    "ar": "الموقع الدقيق",
    "en": "Collection of precise location"
  },
  "consent.item.bills": {
    "zh": "同意拍摄电费账单",
    "fr": "Factures d'électricité",
    "ar": "فواتير الكهرباء",
    "en": "Photos of electricity bills"
  },
  "consent.item.ai": {
    "zh": "同意由 AI 处理并传输到美国（本演示不接入 AI）",
    "fr": "Traitement par IA et transfert vers les États-Unis (aucune IA dans cette démo)",
    "ar": "المعالجة بالذكاء الاصطناعي والنقل إلى الولايات المتحدة (لا يوجد ذكاء اصطناعي في هذا العرض)",
    "en": "AI processing and transfer to the United States (this demo does not use AI)"
  },
  "consent.item.marketing": {
    "zh": "同意回访联系（可选）",
    "fr": "Recontact commercial (facultatif)",
    "ar": "إعادة التواصل التجاري (اختياري)",
    "en": "Follow-up contact (optional)"
  },
  "consent.confirm": {
    "zh": "客户已阅并确认",
    "fr": "Le client a lu et confirme",
    "ar": "اطّلع الزبون ويؤكد",
    "en": "The customer has read and confirmed"
  },
  "consent.warn.photos": {
    "zh": "客户未同意照片，改用手工填写",
    "fr": "Photos non autorisées : saisie manuelle",
    "ar": "الصور غير مصرح بها: إدخال يدوي",
    "en": "Photos not authorized. Enter details manually."
  },
  "consent.warn.bills": {
    "zh": "客户未同意账单，改用口述用电量",
    "fr": "Factures non autorisées : consommation déclarée",
    "ar": "الفواتير غير مصرح بها: استهلاك مصرَّح به",
    "en": "Bill photos not authorized. Ask the customer for their electricity use."
  },
  "interview.title": {
    "zh": "客户访谈",
    "fr": "Entretien client",
    "ar": "مقابلة الزبون",
    "en": "Customer interview"
  },
  "interview.q1": {
    "zh": "您装光伏，最想解决什么？省电费，还是停电时不断电？",
    "fr": "Pourquoi installer du solaire : réduire la facture ou ne pas manquer d'électricité en cas de coupure ?",
    "ar": "لماذا تريد تركيب الطاقة الشمسية: لتقليل الفاتورة أم لضمان الكهرباء عند الانقطاع؟",
    "en": "What's your main reason for installing solar: lower bills or keeping the power on during outages?"
  },
  "interview.q1.a": {
    "zh": "省电费",
    "fr": "Réduire la facture",
    "ar": "تقليل الفاتورة",
    "en": "Lower electricity bills"
  },
  "interview.q1.b": {
    "zh": "停电保障",
    "fr": "Continuité en cas de coupure",
    "ar": "الاستمرار عند الانقطاع",
    "en": "Backup power during outages"
  },
  "interview.q1.c": {
    "zh": "两者兼顾",
    "fr": "Les deux",
    "ar": "كلاهما",
    "en": "Both"
  },
  "interview.q2": {
    "zh": "您家一个月电费大概多少？（MAD）",
    "fr": "Environ combien payez-vous d'électricité par mois ? (MAD)",
    "ar": "كم تدفع تقريبًا للكهرباء شهريًا؟ (درهم)",
    "en": "About how much do you pay for electricity each month? (MAD)"
  },
  "interview.q3": {
    "zh": "一个月大概停几次电？每次大概多久？",
    "fr": "Combien de coupures par mois, et combien de temps chacune ?",
    "ar": "كم مرة ينقطع الكهرباء شهريًا، وكم تدوم كل مرة؟",
    "en": "About how often does the power go out each month, and how long does each outage last?"
  },
  "interview.q4": {
    "zh": "停电时，您最希望哪些东西还能用？",
    "fr": "En cas de coupure, qu'est-ce qui doit continuer à fonctionner ?",
    "ar": "عند انقطاع الكهرباء، ما الأجهزة التي يجب أن تستمر في العمل؟",
    "en": "What would you most like to keep running during an outage?"
  },
  "interview.q5": {
    "zh": "停电时，您希望这些设备能撑多久？",
    "fr": "Pendant combien de temps ?",
    "ar": "لكم من الوقت؟",
    "en": "How long should those devices keep running during an outage?"
  },
  "interview.q6": {
    "zh": "您大概打算投入多少？（MAD）",
    "fr": "Quel budget envisagez-vous ? (MAD)",
    "ar": "ما الميزانية التي تفكر فيها؟ (درهم)",
    "en": "What's your approximate budget? (MAD)"
  },
  "interview.q7": {
    "zh": "您打算什么时候做？以后会不会增加电器？",
    "fr": "Quand souhaitez-vous réaliser le projet ? Prévoyez-vous d'ajouter des appareils ?",
    "ar": "متى تريد تنفيذ المشروع؟ هل تخطط لإضافة أجهزة؟",
    "en": "When do you plan to install? Might you add any appliances later?"
  },
  "interview.q8": {
    "zh": "屋顶或房屋有什么限制吗？",
    "fr": "Y a-t-il des contraintes sur la toiture ou la maison ?",
    "ar": "هل هناك قيود على السطح أو المنزل؟",
    "en": "Are there any constraints with the roof or the house?"
  },
  "interview.why": {
    "zh": "为什么要问",
    "fr": "Pourquoi cette question",
    "ar": "لماذا هذا السؤال",
    "en": "Why ask?"
  },
  "interview.summary": {
    "zh": "需求摘要",
    "fr": "Résumé des besoins",
    "ar": "ملخص الاحتياجات",
    "en": "Needs summary"
  },
  "interview.confirm": {
    "zh": "确认摘要",
    "fr": "Confirmer le résumé",
    "ar": "تأكيد الملخص",
    "en": "Confirm summary"
  },
  "survey.title": {
    "zh": "踏勘拍照",
    "fr": "Photos du site",
    "ar": "صور الموقع",
    "en": "Site survey photos"
  },
  "survey.take": {
    "zh": "拍照/选择照片",
    "fr": "Prendre / choisir une photo",
    "ar": "التقاط / اختيار صورة",
    "en": "Take or choose a photo"
  },
  "survey.use_sample": {
    "zh": "使用示例照片",
    "fr": "Utiliser la photo d'exemple",
    "ar": "استخدام صورة المثال",
    "en": "Use sample photo"
  },
  "survey.retake": {
    "zh": "重拍",
    "fr": "Reprendre",
    "ar": "إعادة الالتقاط",
    "en": "Retake photo"
  },
  "survey.s1": {
    "zh": "屋顶全景",
    "fr": "Vue d'ensemble de la toiture",
    "ar": "منظر عام للسطح",
    "en": "Full roof view"
  },
  "survey.s2": {
    "zh": "屋顶方向与障碍物",
    "fr": "Orientation et obstacles",
    "ar": "الاتجاه والعوائق",
    "en": "Roof orientation and obstacles"
  },
  "survey.s3": {
    "zh": "电表与配电箱外观（不开箱）",
    "fr": "Compteur et coffret vus de l'extérieur (ne pas ouvrir)",
    "ar": "العداد ولوحة التوزيع من الخارج (لا تفتح اللوحة)",
    "en": "Meter and distribution box exterior (do not open)"
  },
  "survey.s4": {
    "zh": "逆变器/电池拟安装位置",
    "fr": "Emplacement prévu onduleur / batterie",
    "ar": "موقع العاكس/البطارية المقترح",
    "en": "Proposed inverter and battery location"
  },
  "survey.s5": {
    "zh": "可能的线缆路径",
    "fr": "Chemin de câbles possible",
    "ar": "مسار الكابلات المحتمل",
    "en": "Possible cable route"
  },
  "survey.safety": {
    "zh": "只拍能安全拍到的内容；不要拍人和身份证。",
    "fr": "Ne photographiez que ce qui est accessible en sécurité ; ni personnes ni carte d'identité.",
    "ar": "صوّر فقط ما يمكن تصويره بأمان؛ لا تصوّر الأشخاص ولا بطاقة التعريف.",
    "en": "Photograph only what you can safely reach. Keep people and ID cards out of photos."
  },
  "bill.title": {
    "zh": "电费账单",
    "fr": "Facture d'électricité",
    "ar": "فاتورة الكهرباء",
    "en": "Electricity bill"
  },
  "bill.use_sample": {
    "zh": "使用示例账单",
    "fr": "Utiliser la facture d'exemple",
    "ar": "استخدام فاتورة المثال",
    "en": "Use sample bill"
  },
  "bill.upload": {
    "zh": "从手机选择图片",
    "fr": "Choisir une image",
    "ar": "اختيار صورة",
    "en": "Choose an image from your phone"
  },
  "bill.result": {
    "zh": "识别结果",
    "fr": "Résultat de lecture",
    "ar": "نتيجة القراءة",
    "en": "Recognition results"
  },
  "bill.original": {
    "zh": "原识别值",
    "fr": "Valeur lue à l'origine",
    "ar": "القيمة الأصلية المقروءة",
    "en": "Original recognized value"
  },
  "bill.status.pending": {
    "zh": "待确认",
    "fr": "À vérifier",
    "ar": "بانتظار التحقق",
    "en": "To verify"
  },
  "bill.status.edited": {
    "zh": "已修改",
    "fr": "Modifié",
    "ar": "معدَّل",
    "en": "Edited"
  },
  "bill.status.confirmed": {
    "zh": "已确认",
    "fr": "Confirmé",
    "ar": "مؤكد",
    "en": "Confirmed"
  },
  "bill.check": {
    "zh": "请核对",
    "fr": "À vérifier",
    "ar": "يرجى التحقق",
    "en": "Please verify"
  },
  "bill.confirm": {
    "zh": "确认账单信息",
    "fr": "Confirmer les informations",
    "ar": "تأكيد المعلومات",
    "en": "Confirm bill details"
  },
  "bill.restore": {
    "zh": "恢复识别值",
    "fr": "Rétablir les valeurs lues",
    "ar": "استعادة القيم المقروءة",
    "en": "Restore recognized values"
  },
  "bill.f.supplier": {
    "zh": "供电方",
    "fr": "Fournisseur",
    "ar": "المورد",
    "en": "Electricity supplier"
  },
  "bill.f.contract": {
    "zh": "合同号",
    "fr": "N° de contrat",
    "ar": "رقم العقد",
    "en": "Contract number"
  },
  "bill.f.meter": {
    "zh": "电表号",
    "fr": "N° de compteur",
    "ar": "رقم العداد",
    "en": "Meter number"
  },
  "bill.f.start": {
    "zh": "账期开始",
    "fr": "Début de période",
    "ar": "بداية الفترة",
    "en": "Period start"
  },
  "bill.f.end": {
    "zh": "账期结束",
    "fr": "Fin de période",
    "ar": "نهاية الفترة",
    "en": "Period end"
  },
  "bill.f.kwh": {
    "zh": "用电量 (kWh)",
    "fr": "Consommation (kWh)",
    "ar": "الاستهلاك (كيلوواط ساعة)",
    "en": "Electricity use (kWh)"
  },
  "bill.f.amount": {
    "zh": "金额 (MAD)",
    "fr": "Montant (MAD)",
    "ar": "المبلغ (درهم)",
    "en": "Amount (MAD)"
  },
  "bill.f.phase": {
    "zh": "供电类型",
    "fr": "Type d'alimentation",
    "ar": "نوع التغذية",
    "en": "Supply type"
  },
  "proposal.title": {
    "zh": "初步方案",
    "fr": "Proposition préliminaire",
    "ar": "العرض الأولي",
    "en": "Preliminary proposal"
  },
  "proposal.preliminary": {
    "zh": "初步·演示",
    "fr": "Préliminaire · démo",
    "ar": "أولي · تجريبي",
    "en": "Preliminary · Demo"
  },
  "proposal.pv": {
    "zh": "光伏容量 (kWp)",
    "fr": "Puissance PV (kWc)",
    "ar": "قدرة الألواح (كيلوواط ذروة)",
    "en": "Solar capacity (kWp)"
  },
  "proposal.battery": {
    "zh": "电池容量 (kWh)",
    "fr": "Capacité batterie (kWh)",
    "ar": "سعة البطارية (كيلوواط ساعة)",
    "en": "Battery capacity (kWh)"
  },
  "proposal.generation": {
    "zh": "年发电量 (kWh)",
    "fr": "Production annuelle (kWh)",
    "ar": "الإنتاج السنوي (كيلوواط ساعة)",
    "en": "Annual generation (kWh)"
  },
  "proposal.saving": {
    "zh": "年节省 (MAD)",
    "fr": "Économie annuelle (MAD)",
    "ar": "التوفير السنوي (درهم)",
    "en": "Annual savings (MAD)"
  },
  "proposal.backup": {
    "zh": "备电时长 (小时)",
    "fr": "Durée de secours (h)",
    "ar": "مدة الاحتياط (ساعة)",
    "en": "Backup duration (h)"
  },
  "proposal.assumptions": {
    "zh": "假设",
    "fr": "Hypothèses",
    "ar": "الافتراضات",
    "en": "Assumptions"
  },
  "proposal.limits": {
    "zh": "前提与限制",
    "fr": "Conditions et limites",
    "ar": "الشروط والحدود",
    "en": "Conditions and limitations"
  },
  "proposal.to_quote": {
    "zh": "查看报价示意",
    "fr": "Voir le devis indicatif",
    "ar": "عرض السعر التقديري",
    "en": "View indicative quote"
  },
  "quote.title": {
    "zh": "报价示意",
    "fr": "Devis indicatif",
    "ar": "عرض سعر تقديري",
    "en": "Indicative quote"
  },
  "quote.status": {
    "zh": "预算报价（演示）",
    "fr": "Devis estimatif (démo)",
    "ar": "عرض سعر تقديري (تجريبي)",
    "en": "Budget quote (demo)"
  },
  "quote.no": {
    "zh": "报价编号",
    "fr": "N° de devis",
    "ar": "رقم العرض",
    "en": "Quote number"
  },
  "quote.date": {
    "zh": "日期",
    "fr": "Date",
    "ar": "التاريخ",
    "en": "Date"
  },
  "quote.valid": {
    "zh": "有效期",
    "fr": "Validité",
    "ar": "الصلاحية",
    "en": "Valid for"
  },
  "quote.item": {
    "zh": "项目",
    "fr": "Désignation",
    "ar": "البيان",
    "en": "Item"
  },
  "quote.qty": {
    "zh": "数量",
    "fr": "Qté",
    "ar": "الكمية",
    "en": "Qty"
  },
  "quote.unit_price": {
    "zh": "单价 (MAD)",
    "fr": "Prix unitaire (MAD)",
    "ar": "سعر الوحدة (درهم)",
    "en": "Unit price (MAD)"
  },
  "quote.amount": {
    "zh": "金额 (MAD)",
    "fr": "Montant (MAD)",
    "ar": "المبلغ (درهم)",
    "en": "Amount (MAD)"
  },
  "quote.total": {
    "zh": "合计（不含税费）",
    "fr": "Total (hors taxes)",
    "ar": "المجموع (دون ضرائب)",
    "en": "Total (excluding taxes and fees)"
  },
  "quote.tax": {
    "zh": "税费（示例，未确认）",
    "fr": "Taxes (exemple, non confirmées)",
    "ar": "ضرائب (مثال، غير مؤكدة)",
    "en": "Taxes and fees (sample, unconfirmed)"
  },
  "quote.not_sent": {
    "zh": "演示环境不会向真实客户发送任何报价。",
    "fr": "L'environnement de démonstration n'envoie aucun devis à un client réel.",
    "ar": "بيئة العرض لا ترسل أي عرض سعر إلى زبون حقيقي.",
    "en": "This demo does not send quotes to real customers."
  },
  "quote.only_opt2": {
    "zh": "本演示报价对应方案二（光储均衡）。",
    "fr": "Ce devis de démo correspond à l'option 2 (équilibrée).",
    "ar": "عرض السعر التجريبي يخص الخيار 2 (المتوازن).",
    "en": "This demo quote is for Option 2 (balanced solar and battery storage)."
  }
};
const SAMPLE_SVG = {
  "samples/roof_overview.svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 380 210\"><rect width=\"380\" height=\"210\" rx=\"14\" fill=\"#e6eee6\"/><rect x=\"14\" y=\"13\" width=\"352\" height=\"31\" rx=\"9\" fill=\"#274f41\"/><g fill=\"#fff\" font-family=\"system-ui,sans-serif\" font-size=\"16\" text-anchor=\"middle\"><text x=\"90\" y=\"35\">示例</text><text x=\"190\" y=\"35\">Exemple</text><text x=\"290\" y=\"35\" direction=\"rtl\">مثال</text></g><circle cx=\"300\" cy=\"60\" r=\"19\" fill=\"#ffbc58\"/><path d=\"M55 157 164 90h169l-93 67z\" fill=\"#f2ca8b\" stroke=\"#273f3a\" stroke-width=\"3\"/><path d=\"M55 157h185l93-67v30l-93 61H55z\" fill=\"#dfab6d\" stroke=\"#273f3a\" stroke-width=\"3\"/><path d=\"M85 145h140l54-37H147z\" fill=\"none\" stroke=\"#fff\" stroke-width=\"4\" stroke-dasharray=\"7 6\"/></svg>",
  "samples/roof_obstacles.svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 380 210\"><rect width=\"380\" height=\"210\" rx=\"14\" fill=\"#e6eee6\"/><rect x=\"14\" y=\"13\" width=\"352\" height=\"31\" rx=\"9\" fill=\"#274f41\"/><g fill=\"#fff\" font-family=\"system-ui,sans-serif\" font-size=\"16\" text-anchor=\"middle\"><text x=\"90\" y=\"35\">示例</text><text x=\"190\" y=\"35\">Exemple</text><text x=\"290\" y=\"35\" direction=\"rtl\">مثال</text></g><path d=\"M55 157 164 90h169l-93 67z\" fill=\"#f2ca8b\" stroke=\"#273f3a\" stroke-width=\"3\"/><path d=\"M55 157h185l93-67v30l-93 61H55z\" fill=\"#dfab6d\" stroke=\"#273f3a\" stroke-width=\"3\"/><path d=\"M210 97v36m-17-31h34m-31 8h28\" stroke=\"#235141\" stroke-width=\"4\"/><rect x=\"263\" y=\"62\" width=\"42\" height=\"57\" rx=\"12\" fill=\"#3d746e\"/><path d=\"M90 115V71m-11 12 11-12 11 12\" fill=\"none\" stroke=\"#235141\" stroke-width=\"4\"/><text x=\"83\" y=\"60\" font-size=\"17\">N</text></svg>",
  "samples/meter_exterior.svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 380 210\"><rect width=\"380\" height=\"210\" rx=\"14\" fill=\"#e6eee6\"/><rect x=\"14\" y=\"13\" width=\"352\" height=\"31\" rx=\"9\" fill=\"#274f41\"/><g fill=\"#fff\" font-family=\"system-ui,sans-serif\" font-size=\"16\" text-anchor=\"middle\"><text x=\"90\" y=\"35\">示例</text><text x=\"190\" y=\"35\">Exemple</text><text x=\"290\" y=\"35\" direction=\"rtl\">مثال</text></g><rect x=\"75\" y=\"64\" width=\"114\" height=\"112\" rx=\"12\" fill=\"#fae7c5\" stroke=\"#31564b\" stroke-width=\"4\"/><rect x=\"102\" y=\"86\" width=\"60\" height=\"31\" rx=\"4\" fill=\"#31564b\"/><path d=\"M113 101h38\" stroke=\"#fff\" stroke-width=\"4\"/><rect x=\"213\" y=\"64\" width=\"92\" height=\"112\" rx=\"12\" fill=\"#3d746e\"/><path d=\"M279 106v26\" stroke=\"#fff\" stroke-width=\"6\" stroke-linecap=\"round\"/></svg>",
  "samples/equipment_location.svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 380 210\"><rect width=\"380\" height=\"210\" rx=\"14\" fill=\"#e6eee6\"/><rect x=\"14\" y=\"13\" width=\"352\" height=\"31\" rx=\"9\" fill=\"#274f41\"/><g fill=\"#fff\" font-family=\"system-ui,sans-serif\" font-size=\"16\" text-anchor=\"middle\"><text x=\"90\" y=\"35\">示例</text><text x=\"190\" y=\"35\">Exemple</text><text x=\"290\" y=\"35\" direction=\"rtl\">مثال</text></g><path d=\"M55 165h276M82 165V63h211v102\" fill=\"none\" stroke=\"#477768\" stroke-width=\"4\"/><rect x=\"110\" y=\"104\" width=\"63\" height=\"51\" rx=\"6\" fill=\"#f4c27a\"/><rect x=\"194\" y=\"82\" width=\"70\" height=\"73\" rx=\"6\" fill=\"#31564b\"/><path d=\"m220 113 12-14-4 14h11l-15 17 4-17z\" fill=\"#fff4dc\"/></svg>",
  "samples/cable_path.svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 380 210\"><rect width=\"380\" height=\"210\" rx=\"14\" fill=\"#e6eee6\"/><rect x=\"14\" y=\"13\" width=\"352\" height=\"31\" rx=\"9\" fill=\"#274f41\"/><g fill=\"#fff\" font-family=\"system-ui,sans-serif\" font-size=\"16\" text-anchor=\"middle\"><text x=\"90\" y=\"35\">示例</text><text x=\"190\" y=\"35\">Exemple</text><text x=\"290\" y=\"35\" direction=\"rtl\">مثال</text></g><rect x=\"58\" y=\"78\" width=\"263\" height=\"89\" rx=\"10\" fill=\"#f6dfba\"/><path d=\"M90 145h47v-43h126v43h28\" fill=\"none\" stroke=\"#356856\" stroke-width=\"5\" stroke-dasharray=\"9 6\"/><circle cx=\"90\" cy=\"145\" r=\"9\" fill=\"#d5803b\"/><circle cx=\"291\" cy=\"145\" r=\"9\" fill=\"#d5803b\"/></svg>",
  "samples/bill_sample.svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 380 210\"><rect width=\"380\" height=\"210\" rx=\"14\" fill=\"#e6eee6\"/><rect x=\"14\" y=\"13\" width=\"352\" height=\"31\" rx=\"9\" fill=\"#274f41\"/><g fill=\"#fff\" font-family=\"system-ui,sans-serif\" font-size=\"16\" text-anchor=\"middle\"><text x=\"90\" y=\"35\">示例</text><text x=\"190\" y=\"35\">Exemple</text><text x=\"290\" y=\"35\" direction=\"rtl\">مثال</text></g><rect x=\"50\" y=\"60\" width=\"280\" height=\"131\" rx=\"8\" fill=\"#fffdf7\" stroke=\"#54816f\" stroke-width=\"2\"/><g font-family=\"system-ui\" font-size=\"15\" fill=\"#24443a\"><text x=\"69\" y=\"86\">示例账单 · Facture exemple</text><text x=\"69\" y=\"110\">EX-000123 / MTR-EX-7788</text><text x=\"69\" y=\"133\">2026-09-01 → 2026-09-30</text><text x=\"69\" y=\"163\" font-weight=\"700\">612 kWh  ·  1 085,40 MAD</text></g></svg>"
};
