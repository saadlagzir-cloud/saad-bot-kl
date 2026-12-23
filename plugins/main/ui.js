// 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 - A2UI (Meta AI rich response demo)
import crypto from 'crypto'

const imageUrl = '' // حط رابط صورة هنا لو تبي قسم Image يطلع

const handler = async (m, { conn }) => {
  try {
    await conn.relayMessage(m.chat, {
        botForwardedMessage: { message: { richResponseMessage: {
        messageType: 1,
        unifiedResponse: {
            data: Buffer.from(JSON.stringify({
            __typename: "GenAIUnifiedResponse",
            response_id: crypto.randomUUID(),
            sections: [
                ["Card", 1, [
                {id: "root", component: "Card", child: "title"},
                {id: "title", component: "Text", text: "Card · -=TsM=-", variant: "h2"}
                ]],
                ["Text", 1, {id: "bound", text: {"@path": "/status"}}, {status: "Hello"}],
                ["Column", 1, [
                {id: "first", component: "Text", text: "Top"},
                {id: "last", component: "Text", text: "Bottom"}
                ]],
                ["Row", 1, [
                {id: "root", component: "Column", children: ["title", "line"]},
                {id: "title", component: "Text", text: "Row", variant: "h3"},
                {id: "line", component: "Row", children: ["a", "b"], justify: "spaceBetween", align: "center"},
                {id: "a", component: "Text", text: "Left"},
                {id: "b", component: "Text", text: "Right"}
                ]],
                ["Divider", 1, [
                {id: "demo", component: "Divider", axis: "horizontal"},
                {id: "after", component: "Text", text: "Below the divider"}
                ]],
                ["Button", 1, [
                {id: "root", component: "Card", child: "content"},
                {id: "content", component: "Column", children: ["title", "status", "picker", "button"]},
                {id: "title", component: "Text", text: "@TheSatanicMirror on telegram", variant: "h2"},
                {id: "status", component: "Text", text: {"@path": "/status"}},
                {id: "picker", component: "ChoicePicker", value: {"@path": "/mode"}, label: "Mode", variant: "mutuallyExclusive", displayStyle: "chips", options: [{label: "Test", value: "test"}, {label: "Status", value: "status"}]},
                {id: "button", component: "Button", variant: "primary", child: "button_label", action: {event: {name: "sendPrompt", context: {prompt: {"@call": "formatString", args: {value: "-=TsM=- ${/mode}"}}}}}},
                {id: "button_label", component: "Text", text: "Test"}
                ], {status: "All systems online", mode: ["test"]}],
                ["ChoicePicker", 1, {
                id: "picker",
                value: {"@path": "/mode"},
                label: "Mode",
                variant: "mutuallyExclusive",
                displayStyle: "chips",
                options: [
                    {label: "Test", value: "test"},
                    {label: "Status", value: "status"}
                ]
                }, {mode: ["test"]}],
                ["CheckBox", 1, [
                {id: "box", component: "CheckBox", value: {"@path": "/isOn"}, label: "Show details"},
                {id: "note", component: "Text", text: "Details are visible", visible: {"@path": "/isOn"}}
                ], {isOn: true}],
                ["TextField", 1, {
                id: "amount",
                value: {"@path": "/quantity"},
                variant: "number",
                label: "Quantity"
                }, {quantity: 42}],
                ["Slider", 1, {
                id: "slider",
                value: {"@path": "/level"},
                label: "Level",
                min: 0,
                max: 100,
                steps: 10
                }, {level: 60}],
                ["Icon", 1, {name: "star"}],
                ["ProgressBar", 1, {
                label: "Progress",
                value: 72,
                max: 100
                }],
                ["Stepper", 5, {
                id: "count",
                value: {"@path": "/pieces"},
                label: "Pieces",
                min: 0,
                max: 10,
                step: 1
                }, {pieces: 3}],
                ["Callout", 1, {
                text: "All systems online",
                tone: "positive"
                }],
                ["Tabs", 1, [
                {id: "root", component: "Column", children: ["title", "tabs"]},
                {id: "title", component: "Text", text: "Tabs", variant: "h3"},
                {id: "tabs", component: "Tabs", tabs: [
                    {title: "One", child: "one"},
                    {title: "Two", child: "two"}
                ]},
                {id: "one", component: "Text", text: "First panel"},
                {id: "two", component: "Text", text: "Second panel"}
                ]],
                ["Header", 5, [
                {id: "root", component: "Column", children: ["head", "body"]},
                {id: "head", component: "Header", title: "Header", subtitle: "-=TsM=-"},
                {id: "body", component: "Text", text: "System overview"}
                ]],
                ["Hero", 5, {
                value: "98",
                unit: "%",
                label: "Uptime"
                }],
                ["Section", 5, [
                {id: "root", component: "Column", children: ["title", "group"]},
                {id: "title", component: "Text", text: "Section", variant: "h3"},
                {id: "group", component: "Section", title: "System", children: ["inside"]},
                {id: "inside", component: "Text", text: "Ready"}
                ]],
                ["Footer", 5, {
                id: "foot",
                text: "Local sample data"
                }],
                ["List", 5, {
                items: [
                    {title: "Editor", caption: "Ready"},
                    {title: "Studio", caption: "Idle"}
                ],
                density: "regular",
                dividers: true
                }],
                ["Checklist", 5, {
                items: [
                    {label: "Select color", value: {"@path": "/paint"}},
                    {label: "Draw line", value: {"@path": "/line"}}
                ],
                style: "check",
                layout: "stacked"
                }, {paint: true, line: false}],
                ["Flashcard", 4, {
                front: "Capital of France?",
                back: "Paris"
                }],
                ["QuizQuestion", 4, {
                id: "question",
                value: {"@path": "/guess"},
                question: "What is 2 + 2?",
                options: [
                    {label: "Three", value: "three"},
                    {label: "Four", value: "four"}
                ],
                answer: "four",
                explanation: "Two pairs make four."
                }, {guess: []}],
                ["Drawing", 5, {
                width: 240,
                height: 120,
                description: "Two shapes",
                shapes: [
                    {type: "rect", x: 20, y: 20, w: 80, h: 80, fill: "blue"},
                    {type: "circle", cx: 170, cy: 60, r: 36, fill: "green"}
                ]
                }],
                ["Diagram", 1, {
                source: "pie\n\"Blue\" : 60\n\"Green\" : 40",
                description: "Blue 60, green 40",
                svg: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 240 120\"><rect x=\"20\" y=\"35\" width=\"120\" height=\"50\" fill=\"#2563eb\"/><rect x=\"140\" y=\"35\" width=\"80\" height=\"50\" fill=\"#059669\"/></svg>"
                }],
                ["Stats", 5, {
                items: [
                    {label: "Runs", value: "42"},
                    {label: "Success", value: "98%"}
                ],
                layout: "grid"
                }],
                ["Bars", 5, {
                items: [
                    {label: "Alpha", value: 8, max: 10},
                    {label: "Beta", value: 5, max: 10}
                ],
                style: "thick"
                }],
                ["Rings", 5, {
                items: [
                    {label: "Read", value: 6, max: 10},
                    {label: "Write", value: 8, max: 10}
                ]
                }],
                ["Scale", 5, {
                label: "Level",
                value: 65,
                min: 0,
                zones: [
                    {label: "Low", to: 40},
                    {label: "Mid", to: 70},
                    {label: "High", to: 100}
                ],
                style: "mono"
                }],
                ["Breakdown", 5, {
                parts: [
                    {label: "Work", value: 65},
                    {label: "Rest", value: 35}
                ],
                legend: true
                }],
                ["Chart", 5, {
                kind: "line",
                labels: ["Mon", "Tue", "Wed"],
                series: [
                    {name: "Tasks", values: [3, 8, 6]}
                ]
                }],
                ["Radar", 5, {
                axes: ["Speed", "Power", "Range"],
                series: [
                    {name: "Alpha", values: [8, 6, 9]}
                ],
                max: 10
                }],
                ["Table", 5, {
                columns: ["Plan", "Seats"],
                rows: [
                    {cells: ["Basic", "1"]},
                    {cells: ["Team", "5"]}
                ],
                layout: "even"
                }],
                ["Ranges", 5, {
                items: [
                    {label: "Monday", low: 8, high: 16, current: 12},
                    {label: "Tuesday", low: 10, high: 20, current: 14}
                ],
                unit: "°C",
                style: "temperature"
                }],
                ["Ranking", 5, {
                items: [
                    {label: "Alpha", value: 95, text: "95"},
                    {label: "Beta", value: 80, text: "80"}
                ],
                max: 100
                }],
                ["Matchup", 5, {
                left: {name: "Blue", value: "3"},
                right: {name: "Green", value: "2"},
                status: "Final"
                }],
                ["Versus", 5, {
                left: {name: "Blue"},
                right: {name: "Green"},
                rows: [
                    {label: "Points", left: "8", right: "6", leftValue: 8, rightValue: 6, winner: "left"}
                ]
                }],
                ["Timeline", 5, {
                items: [
                    {title: "Started", time: "09:00", state: "done"},
                    {title: "Running", time: "10:00", state: "current"},
                    {title: "Finish", time: "11:00", state: "upcoming"}
                ],
                marker: "dot"
                }],
                ["Journey", 5, {
                legs: [{
                    mode: "train",
                    from: {code: "BER", time: "08:15"},
                    to: {code: "HAM", time: "10:15"}
                }]
                }],
                ["SleepStages", 5, {
                start: "22:00",
                end: "23:00",
                stages: [
                    {stage: "light", minutes: 20},
                    {stage: "deep", minutes: 30},
                    {stage: "rem", minutes: 10}
                ]
                }],
                ["Calendar", 5, {
                year: 2026,
                month: 12,
                today: 16,
                firstDay: "monday",
                days: [
                    {day: 16, dots: 1, highlighted: true}
                ]
                }],
                ["Map", 5, {
                places: [
                    {name: "Berlin", latitude: 52.52, longitude: 13.405}
                ],
                height: "short"
                }],
                ["Message", 5, {
                sender: "Studio",
                body: "The new drawing is ready.",
                subject: "Preview"
                }],
                ["Receipt", 5, {
                lines: [
                    {label: "Pen", amount: "2.00", kind: "item"},
                    {label: "Paper", amount: "3.00", kind: "item"},
                    {label: "Total", amount: "5.00", kind: "total"}
                ]
                }],
                ["Pick", 5, {
                title: "Blue pen",
                caption: "Fine tip",
                reason: "Works well for sketching"
                }],
                ["formatString", 1, {
                id: "result",
                component: "Text",
                text: {
                    "@call": "formatString",
                    args: {value: "Hello ${/who}"}
                }
                }, {who: "World"}],
                ["formatNumber", 1, {
                id: "result",
                component: "Text",
                text: {
                    "@call": "formatNumber",
                    args: {value: 1234.5, decimals: 2, grouping: true}
                }
                }],
                ["formatCurrency", 1, {
                id: "result",
                component: "Text",
                text: {
                    "@call": "formatCurrency",
                    args: {value: 12.5, currency: "EUR"}
                }
                }],
                ["pluralize", 1, {
                id: "result",
                component: "Text",
                text: {
                    "@call": "pluralize",
                    args: {value: 2, one: "One item", other: "Several items"}
                }
                }],
                ["calc", 1, {
                id: "bar",
                component: "ProgressBar",
                label: "20 + 40",
                value: {
                    "@call": "calc",
                    args: {expression: "20 + 40"}
                },
                max: 100
                }],
                ["and", 1, [
                {id: "box", component: "CheckBox", value: {"@path": "/enabled"}, label: "Toggle"},
                {id: "note", component: "Text", text: "true", visible: {
                    "@call": "and",
                    args: {values: [{"@path": "/enabled"}, true]}
                }}
                ], {enabled: true}],
                ["or", 1, [
                {id: "box", component: "CheckBox", value: {"@path": "/enabled"}, label: "Toggle"},
                {id: "note", component: "Text", text: "true", visible: {
                    "@call": "or",
                    args: {values: [{"@path": "/enabled"}, false]}
                }}
                ], {enabled: true}],
                ["not", 1, [
                {id: "box", component: "CheckBox", value: {"@path": "/enabled"}, label: "Toggle"},
                {id: "note", component: "Text", text: "true", visible: {
                    "@call": "not",
                    args: {value: {"@path": "/enabled"}}
                }}
                ], {enabled: false}],
                ["palette", 5, {
                id: "bar",
                component: "ProgressBar",
                label: "Teal",
                value: 70,
                max: 100
                }, {}, "teal"],
                ["Image", 1, {
                url: typeof imageUrl === "string" ? imageUrl.trim() : "",
                description: "My image",
                fit: "contain",
                variant: "mediumFeature"
                }]
            ].map(([name, catalog, content, model = {}, palette], index) => {
                const surfaceId = "s" + (index + 1);
                const items = Array.isArray(content)
                ? content
                : [{id: "demo", component: name, ...content}];
    
                if (name === "Image" && !items[0].url) {
                items[0] = {
                    id: "demo",
                    component: "Text",
                    text: "Image skipped · set imageUrl"
                }
                }
    
                const components = items[0].id === "root" ? items : [
                {
                    id: "root",
                    component: "Column",
                    children: ["title", ...items.map(item => item.id)]
                },
                {
                    id: "title",
                    component: "Text",
                    text: name,
                    variant: "h3"
                },
                ...items
                ];
    
                return {
                __typename: "GenAIUnifiedResponseSection",
                view_model: {
                    __typename: "GenAISingleLayoutViewModel",
                    primitive: {
                    __typename: "GenAIDeclarativeUIPrimitive",
                    format: "a2ui/1.0",
                    version: 2,
                    uuid: crypto.randomUUID(),
                    is_streaming: 0,
                    fallback_text: "Fallback · " + name,
                    ui_json: JSON.stringify([
                        {
                        version: "1.0",
                        createSurface: {
                            surfaceId,
                            catalogId: "https://meta.ai/a2ui/catalogs/meta_ai/v" + catalog + "/catalog.json",
                            ...(palette ? {
                            metadata: {
                                extensions: {palette}
                            }
                            } : {})
                        }
                        },
                        ...(Object.keys(model).length ? [{
                        version: "1.0",
                        updateDataModel: {
                            surfaceId,
                            path: "/",
                            value: model
                        }
                        }] : []),
                        {
                        version: "1.0",
                        updateComponents: {
                            surfaceId,
                            components
                        }
                        }
                    ])
                    }
                }
                }
            })
            })).toString("base64")
        },
         "contextInfo": {
        "forwardingScore": 1,
        "isForwarded": true,
        "forwardedAiBotMessageInfo": { 
            "botName": "Meta AI", 
            "botJid": "13135550002@s.whatsapp.net",
            "creatorName": "" 
        },
        "pairedMediaType": "NOT_PAIRED_MEDIA", 
        "forwardOrigin": "META_AI", 
        "botMessageSharingInfo": { 
            "botEntryPointOrigin": "CHATLIST",    
            "forwardScore": 1
        } 
    }
        } } }
    },{})
    await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } })
  } catch (e) {
    console.error('[A2UI] error:', e)
    await m.reply('❌ ' + (e.message || e))
  }
}

handler.help = ['a2ui']
handler.tags = ['main']
handler.command = /^(a2ui|ui|واجهة)$/i

export default handler
