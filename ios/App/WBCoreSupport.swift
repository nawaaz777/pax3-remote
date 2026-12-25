import UIKit

// WBCore was written to sit inside the WebBLE browser app. Its developer
// console (a log panel for web developers) refers to a few things from that
// app. This remote never shows the console, so these are minimal stand-ins
// that let WBCore build unchanged.

final class ConsoleSettings {
    var lastConsoleHeight: Float = 1.0
    var lastYScrollOffset: Float = 0.0
}

let BUD = ConsoleSettings()

extension NotificationCenter {
    func postGeneralNotification(_ systemImageName: String, _ text: String) {}
}

class WebBLEViewController: UIViewController {
    var webViewController: WBWebViewController!
    weak var consoleViewBottomConstraint: NSLayoutConstraint?

    func addConsoleCVC(_ controller: ConsoleContainerViewController) {}
    func removeConsoleCVC() {}
}
