@echo off
REM Task #7 Verification Script
REM Checks that all components are in place and data exists

echo ======================================================================
echo Task #7 Verification - Hardware Results Tab
echo ======================================================================
echo.

REM Check new components exist
echo [1/6] Checking MetricsSummary.tsx...
if exist "src\components\MetricsSummary.tsx" (
    echo   [OK] MetricsSummary.tsx found
) else (
    echo   [ERROR] MetricsSummary.tsx missing
    exit /b 1
)

echo [2/6] Checking ThroughputCard.tsx...
if exist "src\components\ThroughputCard.tsx" (
    echo   [OK] ThroughputCard.tsx found
) else (
    echo   [ERROR] ThroughputCard.tsx missing
    exit /b 1
)

echo [3/6] Checking updated page.tsx...
findstr /C:"dataSource" "src\app\data\page.tsx" >nul
if %ERRORLEVEL% EQU 0 (
    echo   [OK] page.tsx has dataSource state
) else (
    echo   [ERROR] page.tsx missing dataSource state
    exit /b 1
)

echo [4/6] Checking aggregated data file...
if exist "public\data\aggregated_hardware_data.json" (
    echo   [OK] aggregated_hardware_data.json found
) else (
    echo   [WARNING] aggregated_hardware_data.json not found
    echo   Run: cd ..\V6_PlutoSDR_RTLSDR ^&^& python aggregate_hardware_data.py
)

echo [5/6] Checking aggregation script...
if exist "..\V6_PlutoSDR_RTLSDR\aggregate_hardware_data.py" (
    echo   [OK] aggregate_hardware_data.py found
) else (
    echo   [ERROR] aggregate_hardware_data.py missing
    exit /b 1
)

echo [6/6] Testing build...
echo   Running npm run build (this may take a minute)...
call npm run build >build_output.txt 2>&1
if %ERRORLEVEL% EQU 0 (
    echo   [OK] Build succeeded
) else (
    echo   [ERROR] Build failed
    echo   Check build_output.txt for details
    exit /b 1
)

echo.
echo ======================================================================
echo Task #7 Verification: ALL CHECKS PASSED
echo ======================================================================
echo.
echo Next steps:
echo 1. Start dev server: npm run dev
echo 2. Navigate to: http://localhost:3000/data
echo 3. Click "Hardware Results (Measured)" tab
echo.

del build_output.txt 2>nul
pause
