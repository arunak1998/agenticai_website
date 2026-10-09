// Captured from real runs of the two projects (gpt-5-mini via an OpenAI-compatible gateway).
export const CAPTURED = {
  "plain": {
    "answer": "I don’t yet have access to your sales.csv file. I can show you two quick options so I can compute the total revenue per region and tell you which is highest:\n\nOption A — if you can paste a small sample (or the whole file) here:\n- Paste the CSV contents (or first ~20 rows) and I’ll parse and compute totals.\n\nOption B — run one of these commands locally and paste the output (pick one based on your environment):\n\n1) If you have Python (recommended):\n- Save this as sum_by_region.py and run: python sum_by_region.py sales.csv",
    "seconds": 5.6,
    "input": 29,
    "output": 619
  },
  "agentAnswer": "📊 **Answer Summary**\nThe West region has the highest total revenue (43,569).  \n\n---\n\n📋 **Key Insights**\n• West: 43,569 total revenue (highest).  \n• North: 42,753 total revenue (2nd).  \n• South: 41,348 total revenue (3rd).  \n• East: 35,437 total revenue (lowest).  \n\n---\n\n📈 **Table Output**\n| Region | Total Revenue |\n|--------|---------------:|\n| West   | 43569          |\n| North  | 42753          |\n| South  | 41348          |\n| East   | 35437          |\n\n🚀 **Next Step Suggestion**\nWould you like a bar chart of revenue by region or a breakdown by category within the top region?",
  "agentTokens": {
    "input": 8614,
    "output": 293,
    "seconds": 11.1
  },
  "tools": [
    {
      "name": "get_files_list",
      "description": "Get list of source CSV files",
      "params": []
    },
    {
      "name": "get_schema",
      "description": "Return the column names and data types of a file.",
      "params": [
        "file_location",
        "file_type"
      ]
    },
    {
      "name": "execute_polars_sql",
      "description": "Reads the data from the given file locations. Note that file_locations",
      "params": [
        "file_locations",
        "query",
        "file_type"
      ]
    }
  ],
  "server": {
    "name": "analyst",
    "protocol": "2025-11-25"
  },
  "columns": [
    [
      "order_id",
      "Int64"
    ],
    [
      "order_date",
      "String"
    ],
    [
      "region",
      "String"
    ],
    [
      "product",
      "String"
    ],
    [
      "category",
      "String"
    ],
    [
      "units",
      "Int64"
    ],
    [
      "unit_price",
      "Int64"
    ],
    [
      "revenue",
      "Int64"
    ]
  ],
  "sql": "WITH region_totals AS (SELECT region, SUM(revenue) AS total_revenue FROM self GROUP BY region) SELECT region, total_revenue FROM region_totals ORDER BY total_revenue DESC",
  "callTokens": [
    2010,
    2040,
    2206,
    2358
  ]
}

export const TRIP_RUN = {
  "usage": {
    "input": 7287,
    "output": 2171,
    "seconds": 30.8
  },
  "events": [
    {
      "t": 2.2,
      "kind": "forecast",
      "days": 4,
      "sample": "Light drizzle"
    },
    {
      "t": 2.2,
      "kind": "tool_start",
      "tool": "search_flights",
      "args": {
        "origin": "Chennai",
        "destination": "London",
        "depart_date": "2026-10-19",
        "return_date": "2026-10-23"
      }
    },
    {
      "t": 2.2,
      "kind": "tool_start",
      "tool": "search_hotels",
      "args": {
        "city": "London",
        "style": "standard"
      }
    },
    {
      "t": 2.2,
      "kind": "tool_start",
      "tool": "search_attractions",
      "args": {
        "city": "London",
        "interests": "History, Food"
      }
    },
    {
      "t": 2.2,
      "kind": "tool_start",
      "tool": "search_restaurants",
      "args": {
        "city": "London"
      }
    },
    {
      "t": 2.2,
      "kind": "tool_start",
      "tool": "search_local_transport",
      "args": {
        "city": "London"
      }
    },
    {
      "t": 5.4,
      "kind": "tool_done",
      "tool": "search_attractions",
      "chars": 1500,
      "preview": "- Best of Things To Do in London - Top 10 Things to Do in London: Harry Potter Tours, Stonehenge Day Trips, London Sightseeing Trips & More."
    },
    {
      "t": 7.1,
      "kind": "tool_done",
      "tool": "search_restaurants",
      "chars": 1500,
      "preview": "- The 14 Best Affordable Restaurants in London - World of Mouth: Find the best cheap eats restaurants in London, United Kingdom recommended "
    },
    {
      "t": 7.6,
      "kind": "tool_done",
      "tool": "search_local_transport",
      "chars": 1500,
      "preview": "- London Public Transport for Tourists: 2026 Guide: Sep 27, 2026 · London public transport for tourists made simple: how to pay, fare caps, "
    },
    {
      "t": 10.6,
      "kind": "tool_done",
      "tool": "search_flights",
      "chars": 1500,
      "preview": "- Chennai to London - Flights to London - Top Deals to London: Fly from Chennai to London with Etihad – Book Your Journey Now! Explore New H"
    },
    {
      "t": 13.3,
      "kind": "tool_done",
      "tool": "search_hotels",
      "chars": 1500,
      "preview": "- Complete London Hotel Prices Guide for 2026 - taketravelinfo.com: Jul 24, 2026 · London hotel prices explained by budget, district, and se"
    },
    {
      "t": 15.5,
      "kind": "writing"
    },
    {
      "t": 30.8,
      "kind": "finished"
    }
  ],
  "plan": {
    "title": "5-day London (from Chennai) — History & Food, light rain forecast",
    "days": [
      {
        "day": 1,
        "title": "Arrival, settling in and local history orientation",
        "n_activities": 3
      },
      {
        "day": 2,
        "title": "Historic core: City, Westminster and covered options",
        "n_activities": 3
      },
      {
        "day": 3,
        "title": "Museum day — indoor (foggy morning)",
        "n_activities": 3
      },
      {
        "day": 4,
        "title": "Day trip option or deeper history in central London",
        "n_activities": 3
      },
      {
        "day": 5,
        "title": "Departure day: last museum or market and travel home",
        "n_activities": 3
      }
    ],
    "budget": [
      {
        "category": "Flights",
        "amount": 140000
      },
      {
        "category": "Stay",
        "amount": 44000
      },
      {
        "category": "Food",
        "amount": 16000
      },
      {
        "category": "Local transport",
        "amount": 6000
      },
      {
        "category": "Activities",
        "amount": 18000
      }
    ],
    "total": 224000
  },
  "request": {
    "origin": "Chennai",
    "destination": "London",
    "start_date": "2026-10-19",
    "days": 5,
    "travelers": 2,
    "budget": 250000.0,
    "currency": "INR",
    "style": "standard",
    "interests": [
      "History",
      "Food"
    ],
    "notes": ""
  }
}

export const DASHBOARD_RUN = {
  "question": "Sales dashboard with revenue by region and revenue by category",
  "plan": {
    "seconds": 6.1,
    "metrics": [
      "Total Revenue",
      "Revenue by Region",
      "Revenue by Category",
      "Average Unit Price by Category",
      "Units Sold by Category",
      "Revenue Share by Region",
      "Top Products by Revenue (Top 10)",
      "Revenue Over Time (Monthly)"
    ],
    "input": 810,
    "output": 828
  },
  "sql": {
    "seconds": 0.4,
    "queries": 7
  },
  "render": {
    "seconds": 24.4,
    "chars": 14930,
    "input": 1283,
    "output": 3263
  }
}
