@echo off
REM Double-click this file to run setup.ps1.
REM (Double-clicking a .ps1 file only opens it in Notepad.)
REM It asks for Administrator rights because setup edits the hosts file.
powershell -NoProfile -Command "Start-Process powershell -Verb RunAs -ArgumentList '-NoProfile -NoExit -ExecutionPolicy Bypass -File \"%~dp0setup.ps1\"'"
