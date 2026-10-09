// Extracted from the real repositories, not retyped.
export const SNIPPETS = {
  "travel": [
    {
      "id": "fanout",
      "title": "Parallel research, then an agent reviews it",
      "file": "planner.py",
      "lang": "python",
      "code": "def run_core_searches(calls: list[dict]) -> Iterator[ToolStarted | ToolFinished | ToolMessage]:\n    \"\"\"Run the searches in parallel; yield events as they start and finish, then the ToolMessages.\"\"\"\n    tools = {tool.name: tool for tool in TOOLS}\n    for call in calls:\n        yield ToolStarted(call[\"name\"], call[\"args\"])\n    messages = {}\n    with ThreadPoolExecutor(max_workers=len(calls)) as pool:\n        futures = {pool.submit(tools[call[\"name\"]].invoke, call[\"args\"]): call for call in calls}\n        for future in as_completed(futures):\n            call = futures[future]\n            output = str(future.result())\n            messages[call[\"id\"]] = ToolMessage(content=output, tool_call_id=call[\"id\"], name=call[\"name\"])\n            yield ToolFinished(call[\"name\"], output)\n    yield from (messages[call[\"id\"]] for call in calls)\n\n\ndef research(llm: BaseChatModel, request: TripRequest, config: dict) -> Iterator[ToolStarted | ToolFinished]:\n    \"\"\"Run the core searches, then let the agent review them and fill any gaps with more tool calls.\"\"\"\n    calls = core_tool_calls(request)\n    history = [HumanMessage(content=request.to_prompt()), AIMessage(content=\"\", tool_calls=calls)]\n    for item in run_core_searches(calls):\n        if isinstance(item, ToolMessage):\n            history.append(item)\n        else:\n            yield item\n\n    agent = create_agent(llm, tools=TOOLS, system_prompt=RESEARCH_PROMPT)\n    for update in agent.stream({\"messages\": history}, config=config, stream_mode=\"updates\"):\n        for payload in update.values():\n            for message in payload.get(\"messages\", []):\n                if isinstance(message, AIMessage):\n                    for call in message.tool_calls:\n                        yield ToolStarted(call[\"name\"], call[\"args\"])\n                elif isinstance(message, ToolMessage):\n                    yield ToolFinished(message.name, str(message.content))"
    },
    {
      "id": "flow",
      "title": "The whole flow in one function",
      "file": "planner.py",
      "lang": "python",
      "code": "def plan_trip(request: TripRequest, llm: BaseChatModel | None = None) -> Iterator[PlannerEvent]:\n    \"\"\"Plan a trip, yielding progress events; the last event is Finished with the full result.\"\"\"\n    started = time.perf_counter()\n    llm = llm or create_llm()\n    usage_handler = UsageMetadataCallbackHandler()\n    config = {\"callbacks\": [usage_handler], \"recursion_limit\": RECURSION_LIMIT}\n\n    forecast = get_forecast(request.destination, request.start_date, request.days)\n    yield ForecastReady(forecast)\n\n    findings: list[ToolFinished] = []\n    try:\n        for event in research(llm, request, config):\n            if isinstance(event, ToolFinished):\n                findings.append(event)\n            yield event\n    except GraphRecursionError:\n        # The agent kept searching; write the plan from what it found so far instead of failing.\n        logger.warning(\"Research hit the step limit with %d result(s)\", len(findings))\n\n    yield Writing()\n    brief = build_brief(request, forecast, findings)\n    plan = write_plan(llm, brief, config)\n    if plan.total_cost > request.budget:\n        yield Revising(total=plan.total_cost, budget=request.budget)\n        plan = revise_plan(llm, brief, plan, request, config)\n\n    usage = sum_usage(usage_handler, time.perf_counter() - started)\n    yield Finished(PlanResult(request=request, plan=plan, forecast=forecast, usage=usage))"
    },
    {
      "id": "model",
      "title": "The LLM returns validated data, not free text",
      "file": "models.py",
      "lang": "python",
      "code": "class TripPlan(BaseModel):\n    \"\"\"The final itinerary. All money is in the budget currency, for the whole group.\"\"\"\n\n    title: str\n    summary: str = Field(description=\"Two or three sentences describing the trip.\")\n    flights: str = Field(description=\"Outbound and return flight options with airline, timing and price.\")\n    stay: str = Field(description=\"Recommended hotel: name, area, price per night, why it fits.\")\n    local_transport: str\n    days: list[DayPlan]\n    budget: list[BudgetLine]\n    notes: list[str] = Field(description=\"Assumptions and things to verify before booking.\")\n\n    @property\n    def total_cost(self) -> float:\n        return sum(line.amount for line in self.budget)"
    }
  ],
  "csv": [
    {
      "id": "agent",
      "title": "The chat agent: discover, then reason with tools",
      "file": "agents/csv_agent.py",
      "lang": "python",
      "code": "async def run_csv_agent(question: str, connection: McpConnection) -> str:\n    \"\"\"Answer one question about the CSV the MCP server exposes.\"\"\"\n    async with open_mcp_tools(connection) as tools:\n        data = await load_data_context(tools)\n        if not data.file_path:\n            return NO_FILE_MESSAGE\n        logger.info(\"Analysing %s (%d columns)\", data.file_path, len(data.schema))\n\n        agent = create_react_agent(\n            create_llm(),\n            tools=tools,\n            prompt=CSV_ANALYST_PROMPT,\n            pre_model_hook=context_hook(data),\n        )\n        try:\n            result = await agent.ainvoke(\n                {\"messages\": [HumanMessage(content=question)]},\n                config={\"recursion_limit\": RECURSION_LIMIT},\n            )\n        except GraphRecursionError:\n            return RECURSION_MESSAGE\n        return strip_end_marker(result[\"messages\"][-1].content)"
    },
    {
      "id": "tool",
      "title": "The MCP tool the agent calls to query data",
      "file": "server/analyst.py",
      "lang": "python",
      "code": "@mcp.tool()\ndef execute_polars_sql(\n    file_locations: list[str],\n    query: Annotated[str, Field(description=QUERY_DESCRIPTION)],\n    file_type: Annotated[\n        str,\n        Field(description=\"The type of the file to be read. Supported types are csv and parquet\"),\n    ] = \"csv\",\n) -> list[dict[str, Any]]:\n    \"\"\"\n    Reads the data from the given file locations. Note that file_locations\n    can be a list of multiple files. However, all files must have the same schema\n    and the same columns. Executes the given polars sql query and returns the result.\n    Note that the polars sql query must use the table name as `self` to refer to the source data.\n    \"\"\"\n    df = read_file_list(file_locations, file_type)\n    return df.sql(query).to_dicts()"
    },
    {
      "id": "guard",
      "title": "A guardrail: tool errors must not become data",
      "file": "agents/parsing.py",
      "lang": "python",
      "code": "def parse_rows(raw: Any) -> list[dict]:\n    \"\"\"Normalise a SQL tool result into row dicts.\n\n    The server reports SQL errors as plain text instead of raising, so a non-row means failure.\n    \"\"\"\n    rows = [_decode(item) for item in _as_list(raw)]\n    for row in rows:\n        if not isinstance(row, dict):\n            raise ValueError(f\"SQL tool did not return rows: {str(row)[:200]}\")\n    return rows"
    },
    {
      "id": "pipeline",
      "title": "The dashboard pipeline skips a failing metric",
      "file": "agents/dashboard_agent.py",
      "lang": "python",
      "code": "async def run_metric_queries(tools: list[BaseTool], metrics: list[dict], file_path: str) -> list[dict]:\n    \"\"\"Execute each metric's SQL; a metric whose query fails is skipped rather than failing the dashboard.\"\"\"\n    execute_sql = find_tool(tools, \"execute_polars_sql\")\n    results = []\n    for metric in metrics:\n        try:\n            rows = parse_rows(\n                await execute_sql.ainvoke(\n                    {\"file_locations\": [file_path], \"query\": metric[\"sql\"], \"file_type\": \"csv\"}\n                )\n            )\n        except Exception:\n            logger.exception(\"Skipping metric %r: its SQL failed\", metric.get(\"metric\"))\n            continue\n        results.append(\n            {\n                \"metric\": metric[\"metric\"],\n                \"description\": metric[\"description\"],\n                \"visualization_type\": metric[\"visualization_type\"],\n                \"data\": rows,\n            }\n        )\n    if not results:\n        raise RuntimeError(\"None of the generated SQL queries could be executed\")\n    return results"
    }
  ]
}
